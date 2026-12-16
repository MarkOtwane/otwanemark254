import { DEFAULT_EXPERTISE, DEFAULT_SITE_CONTENT } from './siteDefaults.js';

export const initializeSiteData = async (query) => {
  await query(
    'INSERT INTO site_content (id, content) VALUES (1, $1::jsonb) ON CONFLICT (id) DO NOTHING',
    [JSON.stringify(DEFAULT_SITE_CONTENT)]
  );

  const result = await query('SELECT COUNT(*)::int AS count FROM expertise');
  if (result.rows[0].count > 0) return;

  const values = [];
  const params = [];
  DEFAULT_EXPERTISE.forEach((item, index) => {
    const offset = index * 4;
    values.push(`($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4})`);
    params.push(item.title, item.description, item.icon, index + 1);
  });
  await query(
    `INSERT INTO expertise (title, description, icon, sort_order) VALUES ${values.join(', ')}`,
    params
  );
};
