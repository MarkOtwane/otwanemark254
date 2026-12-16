import { query } from '../config/database.js';

export const getAbout = async (req, res) => {
  const result = await query('SELECT * FROM about ORDER BY id LIMIT 1');
  if (!result.rows[0]) {
    return res.json({
      title: 'About Me',
      description: 'Highly motivated software engineer with 2+ years of experience in creating impactful digital solutions.',
    });
  }
  res.json(result.rows[0]);
};

export const updateAbout = async (req, res) => {
  const data = req.body;
  const existing = await query('SELECT id FROM about ORDER BY id LIMIT 1');
  const result = existing.rows[0]
    ? await query(
      'UPDATE about SET title = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [data.title, data.description, existing.rows[0].id]
    )
    : await query('INSERT INTO about (title, description) VALUES ($1, $2) RETURNING *', [data.title, data.description]);
  res.json(result.rows[0]);
};

export const getQuickFacts = async (req, res) => {
  const result = await query('SELECT * FROM quick_facts ORDER BY id');
  res.json(result.rows);
};

export const upsertQuickFact = async (req, res) => {
  const data = req.body;
  const result = await query(
    'INSERT INTO quick_facts (label, value, icon) VALUES ($1, $2, $3) RETURNING *',
    [data.label, data.value, data.icon]
  );
  res.json(result.rows[0]);
};

export const updateQuickFact = async (req, res) => {
  const { label, value, icon } = req.body;
  const result = await query(
    'UPDATE quick_facts SET label = $1, value = $2, icon = $3 WHERE id = $4 RETURNING *',
    [label, value, icon, req.params.id]
  );
  if (!result.rows[0]) return res.status(404).json({ error: 'Quick fact not found' });
  res.json(result.rows[0]);
};

export const deleteQuickFact = async (req, res) => {
  const { id } = req.params;
  await query('DELETE FROM quick_facts WHERE id = $1', [id]);
  res.json({ message: 'Quick fact deleted' });
};
