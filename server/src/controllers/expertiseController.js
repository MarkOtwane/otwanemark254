import { query } from '../config/database.js';

const validateExpertise = (body) => {
  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();
  const icon = String(body.icon || 'star').trim();
  const sortOrder = Number(body.sort_order) || 0;
  if (!title) throw Object.assign(new Error('Expertise title is required.'), { status: 400 });
  if (title.length > 255 || description.length > 2000 || icon.length > 100) {
    throw Object.assign(new Error('Expertise fields exceed the allowed length.'), { status: 400 });
  }
  return { title, description, icon, sortOrder };
};

export const getExpertise = async (req, res) => {
  try {
    const result = await query('SELECT * FROM expertise ORDER BY sort_order, id');
    res.json(result.rows);
  } catch (error) {
    console.error('Unable to fetch expertise:', error);
    res.status(500).json({ error: 'Unable to load expertise.' });
  }
};

export const createExpertise = async (req, res) => {
  try {
    const item = validateExpertise(req.body);
    const result = await query(
      'INSERT INTO expertise (title, description, icon, sort_order) VALUES ($1, $2, $3, $4) RETURNING *',
      [item.title, item.description, item.icon, item.sortOrder]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    respondError(res, error, 'Create');
  }
};

export const updateExpertise = async (req, res) => {
  try {
    const item = validateExpertise(req.body);
    const result = await query(
      'UPDATE expertise SET title = $1, description = $2, icon = $3, sort_order = $4 WHERE id = $5 RETURNING *',
      [item.title, item.description, item.icon, item.sortOrder, req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'Expertise item not found.' });
    res.json(result.rows[0]);
  } catch (error) {
    respondError(res, error, 'Update');
  }
};

export const deleteExpertise = async (req, res) => {
  try {
    const result = await query('DELETE FROM expertise WHERE id = $1 RETURNING id', [req.params.id]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Expertise item not found.' });
    res.json({ message: 'Expertise item deleted.' });
  } catch (error) {
    respondError(res, error, 'Delete');
  }
};

function respondError(res, error, operation) {
  if (error.status) return res.status(error.status).json({ error: error.message });
  console.error(`${operation} expertise item failed:`, error);
  return res.status(500).json({ error: 'Unable to save expertise item.' });
}
