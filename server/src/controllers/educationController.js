import { randomUUID } from 'node:crypto';
import { open, rename, unlink, chmod, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { query } from '../config/database.js';

const uploadDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../private_uploads/education');
const publicFields = `
  id, institution_name, qualification, field_of_study, start_date, end_date, description,
  certificate_url, (certificate_filename IS NOT NULL) AS has_certificate,
  created_at, updated_at
`;

const removeFile = async (filename) => {
  if (!filename) return;
  if (!/^[\da-f-]+\.(pdf|jpg|png|webp|upload)$/.test(filename)) {
    console.error('Refusing to remove an education certificate with an invalid stored filename.');
    return;
  }
  try {
    await unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Failed to remove education certificate:', error);
  }
};

const validateData = (body) => {
  const institutionName = String(body.institution_name || '').trim();
  const qualification = String(body.qualification || '').trim();
  const fieldOfStudy = String(body.field_of_study || '').trim();
  const description = String(body.description || '').trim();
  const startDate = String(body.start_date || '').trim() || null;
  const endDate = String(body.end_date || '').trim() || null;
  const certificateUrl = String(body.certificate_url || '').trim() || null;

  if (!institutionName || !qualification) {
    throw Object.assign(new Error('Institution name and qualification are required.'), { status: 400 });
  }
  if (institutionName.length > 255 || qualification.length > 255 || fieldOfStudy.length > 255) {
    throw Object.assign(new Error('Institution, qualification, and field of study must be 255 characters or fewer.'), { status: 400 });
  }
  if (description.length > 5000) {
    throw Object.assign(new Error('Description must be 5,000 characters or fewer.'), { status: 400 });
  }

  for (const date of [startDate, endDate]) {
    if (date) {
      const parsedDate = new Date(`${date}T00:00:00Z`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
        throw Object.assign(new Error('Dates must be valid calendar dates.'), { status: 400 });
      }
    }
  }
  if (startDate && endDate && startDate > endDate) {
    throw Object.assign(new Error('End date must be on or after the start date.'), { status: 400 });
  }
  if (certificateUrl) {
    try {
      if (new URL(certificateUrl).protocol !== 'https:' || certificateUrl.length > 2048) throw new Error();
    } catch {
      throw Object.assign(new Error('Certificate links must be valid HTTPS URLs.'), { status: 400 });
    }
  }

  return {
    institutionName,
    qualification,
    fieldOfStudy: fieldOfStudy || null,
    startDate,
    endDate,
    description: description || null,
    certificateUrl,
  };
};

const verifyFile = async (file) => {
  const handle = await open(file.path, 'r');
  try {
    const header = Buffer.alloc(12);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    const signature = header.subarray(0, bytesRead);

    if (signature.subarray(0, 5).toString() === '%PDF-') return { extension: 'pdf', mimeType: 'application/pdf' };
    if (signature.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return { extension: 'jpg', mimeType: 'image/jpeg' };
    if (signature.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
      return { extension: 'png', mimeType: 'image/png' };
    }
    if (signature.subarray(0, 4).toString() === 'RIFF' && signature.subarray(8, 12).toString() === 'WEBP') {
      return { extension: 'webp', mimeType: 'image/webp' };
    }
    throw Object.assign(new Error('The certificate must be a valid PDF, JPEG, PNG, or WebP file.'), { status: 400 });
  } finally {
    await handle.close();
  }
};

const storeUpload = async (file) => {
  const verified = await verifyFile(file);
  const filename = `${randomUUID()}.${verified.extension}`;
  const destination = path.join(uploadDirectory, filename);
  await mkdir(uploadDirectory, { recursive: true, mode: 0o700 });
  await chmod(uploadDirectory, 0o700);
  await chmod(file.path, 0o600);
  await rename(file.path, destination);
  return { filename, mimeType: verified.mimeType };
};

const respondError = (res, error, operation) => {
  if (error.status) return res.status(error.status).json({ error: error.message });
  console.error(`${operation} education record failed:`, error);
  return res.status(500).json({ error: 'Unable to process the education record.' });
};

export const getEducation = async (req, res) => {
  try {
    const result = await query(
      `SELECT ${publicFields} FROM education ORDER BY start_date DESC NULLS LAST, id DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Unable to fetch education records:', error);
    res.status(500).json({ error: 'Unable to load education records.' });
  }
};

export const createEducation = async (req, res) => {
  let uploaded;
  try {
    const data = validateData(req.body);
    if (req.file) uploaded = await storeUpload(req.file);
    const result = await query(
      `INSERT INTO education
        (institution_name, qualification, field_of_study, start_date, end_date, description,
         certificate_url, certificate_filename, certificate_mime_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING ${publicFields}`,
      [
        data.institutionName, data.qualification, data.fieldOfStudy, data.startDate, data.endDate,
        data.description, uploaded ? null : data.certificateUrl, uploaded?.filename || null, uploaded?.mimeType || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    await removeFile(uploaded?.filename);
    if (req.file && !uploaded) await removeFile(req.file.filename);
    respondError(res, error, 'Create');
  }
};

export const updateEducation = async (req, res) => {
  let uploaded;
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) {
      await removeFile(req.file?.filename);
      return res.status(400).json({ error: 'Invalid education record ID.' });
    }

    const data = validateData(req.body);
    const currentResult = await query('SELECT certificate_filename, certificate_mime_type, certificate_url FROM education WHERE id = $1', [id]);
    const current = currentResult.rows[0];
    if (!current) {
      await removeFile(req.file?.filename);
      return res.status(404).json({ error: 'Education record not found.' });
    }
    if (req.file) uploaded = await storeUpload(req.file);

    const removeCertificate = req.body.remove_certificate === 'true';
    const replaceCertificate = Boolean(req.file || data.certificateUrl || removeCertificate);
    const filename = req.file ? uploaded.filename : removeCertificate || data.certificateUrl ? null : current.certificate_filename;
    const mimeType = req.file ? uploaded.mimeType : filename ? current.certificate_mime_type : null;
    const certificateUrl = req.file || removeCertificate ? null : data.certificateUrl || (replaceCertificate ? null : current.certificate_url);

    const result = await query(
      `UPDATE education SET
        institution_name = $1, qualification = $2, field_of_study = $3, start_date = $4, end_date = $5,
        description = $6, certificate_url = $7, certificate_filename = $8, certificate_mime_type = $9,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $10
       RETURNING ${publicFields}`,
      [
        data.institutionName, data.qualification, data.fieldOfStudy, data.startDate, data.endDate,
        data.description, certificateUrl, filename, mimeType, id,
      ]
    );
    if (uploaded || removeCertificate || data.certificateUrl) await removeFile(current.certificate_filename);
    res.json(result.rows[0]);
  } catch (error) {
    await removeFile(uploaded?.filename);
    if (req.file && !uploaded) await removeFile(req.file.filename);
    respondError(res, error, 'Update');
  }
};

export const deleteEducation = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid education record ID.' });
    const result = await query('DELETE FROM education WHERE id = $1 RETURNING certificate_filename', [id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Education record not found.' });
    await removeFile(result.rows[0].certificate_filename);
    res.json({ message: 'Education record deleted.' });
  } catch (error) {
    respondError(res, error, 'Delete');
  }
};

export const viewCertificate = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1) return res.status(404).json({ error: 'Certificate not found.' });
    const result = await query(
      'SELECT certificate_filename, certificate_mime_type FROM education WHERE id = $1',
      [id]
    );
    const record = result.rows[0];
    if (!record?.certificate_filename) return res.status(404).json({ error: 'Certificate not found.' });
    if (!/^[\da-f-]+\.(pdf|jpg|png|webp)$/.test(record.certificate_filename)) {
      console.error(`Invalid stored certificate filename for education record ${id}.`);
      return res.status(500).json({ error: 'Certificate is unavailable.' });
    }

    const mimeTypeByExtension = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
    };
    const extension = path.extname(record.certificate_filename).slice(1);
    res.set({
      'Content-Type': mimeTypeByExtension[extension],
      'Content-Disposition': `inline; filename="education-certificate-${id}.${extension}"`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=300',
    });
    res.sendFile(path.join(uploadDirectory, record.certificate_filename), (error) => {
      if (error && !res.headersSent) {
        console.error('Unable to serve education certificate:', error);
        res.status(error.statusCode === 404 ? 404 : 500).json({ error: 'Certificate is unavailable.' });
      }
    });
  } catch (error) {
    console.error('Unable to retrieve education certificate:', error);
    res.status(500).json({ error: 'Unable to retrieve certificate.' });
  }
};
