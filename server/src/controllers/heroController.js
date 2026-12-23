import { query } from '../config/database.js';

export const getHero = async (req, res) => {
  const result = await query('SELECT * FROM hero ORDER BY id LIMIT 1');
  if (!result.rows[0]) {
    return res.json({
      greeting: 'Hi, I am',
      name: 'Mark Otwane',
      title: 'Software Engineer',
      subtitle: 'React | Node.js | NestJS | Express | PostgreSQL',
      description: 'I create beautiful, functional and user-centered digital experiences that solve real-world problems.',
      available: true,
      availability_text: 'AVAILABLE FOR OPPORTUNITIES',
      tagline: 'A man of Limitless Possibilities. #give_it_all',
    });
  }
  res.json(result.rows[0]);
};

export const updateHero = async (req, res) => {
  const data = req.body;
  const values = [data.greeting, data.name, data.title, data.subtitle, data.description, data.available, data.availability_text, data.tagline];
  const existing = await query('SELECT id FROM hero ORDER BY id LIMIT 1');
  const result = existing.rows[0]
    ? await query(
      `UPDATE hero SET greeting = $1, name = $2, title = $3, subtitle = $4, description = $5,
       available = $6, availability_text = $7, tagline = $8, updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 RETURNING *`,
      [...values, existing.rows[0].id]
    )
    : await query(
      `INSERT INTO hero (greeting, name, title, subtitle, description, available, availability_text, tagline)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      values
    );
  res.json(result.rows[0]);
};

export const deleteHero = async (req, res) => {
  await query('DELETE FROM hero');
  res.json({ message: 'Hero data deleted' });
};
