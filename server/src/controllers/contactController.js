import { query } from '../config/database.js';

export const getContact = async (req, res) => {
  const result = await query('SELECT * FROM contact ORDER BY id LIMIT 1');
  if (!result.rows[0]) {
    return res.json({ email: 'mark@example.com', phone: '', location: '' });
  }
  res.json(result.rows[0]);
};

export const updateContact = async (req, res) => {
  const data = req.body;
  const values = [data.email, data.phone, data.location];
  const existing = await query('SELECT id FROM contact ORDER BY id LIMIT 1');
  const result = existing.rows[0]
    ? await query(
      'UPDATE contact SET email = $1, phone = $2, location = $3, updated_at = CURRENT_TIMESTAMP WHERE id = $4 RETURNING *',
      [...values, existing.rows[0].id]
    )
    : await query('INSERT INTO contact (email, phone, location) VALUES ($1, $2, $3) RETURNING *', values);
  res.json(result.rows[0]);
};
