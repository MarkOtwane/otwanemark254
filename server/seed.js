import dotenv from 'dotenv';
dotenv.config({ quiet: true });

import { query } from './src/config/database.js';
import { initializeSiteData } from './src/config/initializeSiteData.js';

async function seed() {
  console.log('Seeding database...');

  await query(`DELETE FROM project_tags; DELETE FROM projects; DELETE FROM testimonials; DELETE FROM skills; DELETE FROM quick_facts; DELETE FROM about; DELETE FROM hero; DELETE FROM contact; DELETE FROM social_links; DELETE FROM expertise;`);
  await initializeSiteData(query);

  await query(`INSERT INTO hero (greeting, name, title, subtitle, description, available, availability_text, tagline) VALUES ('Hi, I am', 'Mark Otwane', 'Full-Stack JavaScript Developer', 'React | Node.js | NestJS | Express | PostgreSQL', 'I build, deploy and maintain production web applications.', true, 'AVAILABLE FOR OPPORTUNITIES', 'Open to remote junior and mid-level engineering roles, paid internships and contract work.')`);

  await query(`INSERT INTO about (title, description) VALUES ('About Me', 'Full-stack JavaScript developer and Applied Computer Science graduate (Second Class Honours, Upper Division). I build, deploy and maintain production web applications with React, Node.js, NestJS, Express and PostgreSQL. Founder of Chuka Eats, a live food-delivery platform. Open to remote junior and mid-level engineering roles, paid internships and contract work.')`);

  const about = await query('SELECT id FROM about LIMIT 1');
  const aboutId = about.rows[0].id;

  await query(`INSERT INTO quick_facts (label, value, icon, section_id) VALUES 
    ('Name', 'Mark Otwane', 'person', ${aboutId}),
    ('Headline', 'Full-Stack JavaScript Developer', 'work', ${aboutId}),
    ('Location', 'Chuka, Kenya', 'location_on', ${aboutId}),
    ('Email', 'otwanemark254@gmail.com', 'mail', ${aboutId}),
    ('Experience', 'Remote ready', 'work', ${aboutId})
  `);

  await query(`INSERT INTO skills (name, icon, sort_order) VALUES 
    ('JavaScript', 'javascript', 1),
    ('TypeScript', 'code', 2),
    ('Python', 'terminal', 3),
    ('React', 'deployed_code', 4),
    ('HTML', 'html', 5),
    ('CSS', 'css', 6),
    ('Node.js', 'hub', 7),
    ('NestJS', 'dns', 8),
    ('Express', 'api', 9),
    ('REST APIs', 'api', 10),
    ('PostgreSQL', 'database', 11),
    ('MongoDB', 'storage', 12),
    ('MySQL', 'database', 13),
    ('Git', 'commit', 14),
    ('GitHub', 'code', 15),
    ('Docker', 'docker', 16),
    ('CI/CD', 'cloud_upload', 17),
    ('Vercel', 'cloud', 18),
    ('Netlify', 'cloud', 19),
    ('Render', 'cloud', 20),
    ('Linux', 'computer', 21),
    ('unit and integration testing', 'check_circle', 22),
    ('code review', 'edit', 23),
    ('Agile', 'people', 24)
  `);

  await query(`INSERT INTO projects (title, description, image_url, live_url, github_url, sort_order, featured) VALUES 
    ('Chuka Eats', 'Live food-delivery platform in production since August 2026. React frontend, Express and MongoDB backend. I handle deployment, maintenance, vendor onboarding, support and marketing.', NULL, 'https://chukaeats.co.ke/', NULL, 1, true),
    ('Parcel Pilot', 'Parcel delivery system built as part of an Agile team at Teach2Give. NestJS REST APIs with PostgreSQL.', NULL, 'https://parcel-pilot-tau.vercel.app/', NULL, 2, true),
    ('FitNation', 'Fitness application with a React frontend and an Express backend.', NULL, 'https://fit-nation-web.vercel.app/', NULL, 3, true),
    ('Photographer website', 'Website for a photographer showcasing visual galleries, services, and elegant content presentation.', NULL, 'https://photograph-studio.vercel.app/', NULL, 4, true)
  `);

  const projects = await query('SELECT id FROM projects');
  await query(`INSERT INTO project_tags (project_id, name, color) VALUES 
    (${projects.rows[0].id}, 'React', ''),
    (${projects.rows[0].id}, 'Express', ''),
    (${projects.rows[0].id}, 'MongoDB', ''),
    (${projects.rows[1].id}, 'NestJS', ''),
    (${projects.rows[1].id}, 'PostgreSQL', ''),
    (${projects.rows[2].id}, 'React', ''),
    (${projects.rows[2].id}, 'Express', ''),
    (${projects.rows[3].id}, 'HTML', ''),
    (${projects.rows[3].id}, 'CSS', '')
  `);

  await query(`INSERT INTO contact (email, phone, location) VALUES ('otwanemark254@gmail.com', '', 'Chuka, Kenya')`);

  await query(`INSERT INTO social_links (platform, url, icon, sort_order) VALUES 
    ('github', 'https://github.com/MarkOtwane', 'github', 1),
    ('linkedin', 'https://linkedin.com/in/mark-otwane-800871349', 'work', 2)
  `);

  console.log('Database seeded successfully!');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
