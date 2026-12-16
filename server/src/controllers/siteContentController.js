import { query } from '../config/database.js';
import { DEFAULT_SITE_CONTENT } from '../config/siteDefaults.js';

const urlFields = new Set([
  'profile_image_url',
  'resume_url',
  'hero_primary_url',
  'hero_secondary_url',
  'projects_all_url',
  'contact_form_url',
  'footer_credit_url',
]);

const validateUrl = (key, value) => {
  if (!value) return '';
  if (key === 'profile_image_url' && /^(\/|\.\/)[^\\]*$/.test(value) && !value.includes('..')) return value;
  if ((key === 'hero_primary_url' || key === 'hero_secondary_url') && /^#[\w-]+$/.test(value)) return value;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href;
  } catch {}
  throw Object.assign(new Error(`${key.replaceAll('_', ' ')} must be a valid HTTPS URL.`), { status: 400 });
};

const validateContent = (body) => {
  const updates = {};
  for (const [key, defaultValue] of Object.entries(DEFAULT_SITE_CONTENT)) {
    if (!(key in body)) continue;
    if (key === 'quote_items') {
      if (!Array.isArray(body.quote_items) || body.quote_items.length > 100) {
        throw Object.assign(new Error('Quotes must be a list of no more than 100 items.'), { status: 400 });
      }
      const quotes = body.quote_items.map((quote) => String(quote).trim()).filter(Boolean);
      if (quotes.some((quote) => quote.length > 500)) {
        throw Object.assign(new Error('Each quote must be 500 characters or fewer.'), { status: 400 });
      }
      updates.quote_items = quotes;
      continue;
    }

    if (typeof body[key] !== 'string') {
      throw Object.assign(new Error(`${key.replaceAll('_', ' ')} must be text.`), { status: 400 });
    }
    const value = body[key].trim();
    if (value.length > (key.endsWith('_heading') || key.endsWith('_label') ? 255 : 5000)) {
      throw Object.assign(new Error(`${key.replaceAll('_', ' ')} is too long.`), { status: 400 });
    }
    updates[key] = urlFields.has(key) ? validateUrl(key, value) : value;
  }
  return updates;
};

export const getSiteContent = async (req, res) => {
  try {
    const result = await query('SELECT content FROM site_content WHERE id = 1');
    res.json({ ...DEFAULT_SITE_CONTENT, ...(result.rows[0]?.content || {}) });
  } catch (error) {
    console.error('Unable to fetch site content:', error);
    res.status(500).json({ error: 'Unable to load website content.' });
  }
};

export const updateSiteContent = async (req, res) => {
  try {
    const result = await query('SELECT content FROM site_content WHERE id = 1');
    const content = { ...DEFAULT_SITE_CONTENT, ...(result.rows[0]?.content || {}), ...validateContent(req.body) };
    const saved = await query(
      `INSERT INTO site_content (id, content) VALUES (1, $1::jsonb)
       ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content, updated_at = CURRENT_TIMESTAMP
       RETURNING content`,
      [JSON.stringify(content)]
    );
    res.json({ ...DEFAULT_SITE_CONTENT, ...saved.rows[0].content });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ error: error.message });
    console.error('Unable to update site content:', error);
    res.status(500).json({ error: 'Unable to save website content.' });
  }
};
