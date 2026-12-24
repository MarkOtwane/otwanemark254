# Mark Otwane - Portfolio Website

A modern, responsive portfolio website showcasing my skills as a Software Engineer specializing in JavaScript, React, and Node JS.

## Features

- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices
- **Dark/Light Theme**: Toggle between themes with smooth transitions
- **Modern Animations**: Smooth scroll reveals and micro-interactions
- **Admin Dashboard**: Full CRUD interface to manage all portfolio content
- **Admin Themes**: Persistent light and dark dashboard themes
- **Website Content Editor**: Manage section headings, copy, links, images, and footer text
- **Backend API**: Node.js + Express REST API with PostgreSQL database
- **Dynamic Content**: Frontend fetches data from backend API
- **Clean Code**: Well-structured HTML, CSS, and JavaScript

## 🛠 Tech Stack

### Frontend
- **HTML5, CSS3, JavaScript** (vanilla)
- **Icons**: Material Symbols Outlined
- **Fonts**: Inter (Google Fonts)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing

## Project Structure

```
portfolio-website/
├── index.html              # Main portfolio page
├── style.css               # Main stylesheet
├── app.js                  # Frontend API integration
├── mark.png                # Profile image
├── package.json            # Root project metadata
├── .gitignore              # Git ignore rules
├── admin/
│   └── index.html          # Admin dashboard (CRUD interface)
├── server/
│   ├── package.json        # Server dependencies
│   ├── .env                # Server environment variables (not in git)
│   ├── .gitignore          # Server git ignore
│   ├── init-db.js          # Database initialization script
│   ├── seed.js             # Database seeding script
│   └── src/
│       ├── index.js        # Express server entry point
│       ├── config/
│       │   ├── env.js      # Environment configuration
│       │   ├── database.js # PostgreSQL connection pool
│       │   ├── siteDefaults.js
│       │   └── initializeSiteData.js
│       ├── controllers/    # Route handlers
│       │   ├── adminController.js
│       │   ├── educationController.js
│       │   ├── expertiseController.js
│       │   ├── siteContentController.js
│       │   ├── heroController.js
│       │   ├── aboutController.js
│       │   ├── skillController.js
│       │   ├── projectController.js
│       │   ├── testimonialController.js
│       │   ├── contactController.js
│       │   └── socialController.js
│       ├── middleware/
│       │   └── auth.js     # JWT authentication middleware
│       └── routes/         # API route definitions
│           ├── adminRoutes.js
│           ├── educationRoutes.js
│           ├── expertiseRoutes.js
│           ├── siteContentRoutes.js
│           ├── heroRoutes.js
│           ├── aboutRoutes.js
│           ├── skillRoutes.js
│           ├── projectRoutes.js
│           ├── testimonialRoutes.js
│           ├── contactRoutes.js
│           └── socialRoutes.js
└── README.md               # This file
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL (v14+)
- npm or yarn

### 1. Clone the Repository

```bash
git clone YOUR_REPO_URL
cd portfolio-website
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install
cd ..
```

### 3. Configure Environment

Create `server/.env` (this file is git-ignored) and configure the database, a strong JWT signing secret, and the initial administrator credentials:

```env
PORT=5000
DATABASE_URL=postgres://your_user:your_password@localhost:5432/portfolio
JWT_SECRET=replace-with-a-long-random-secret
NODE_ENV=development
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=replace-with-a-unique-password-of-at-least-12-characters
```

Use your deployment's secret manager instead of a committed file in production. Do not commit real passwords or secrets.

### 4. Start PostgreSQL

Make sure PostgreSQL is running locally:

```bash
# Check if PostgreSQL is running
pg_isready

# Start PostgreSQL (Ubuntu/Debian)
sudo systemctl start postgresql

# Or using Docker
docker start postgres-container
```

### 5. Create Database

```bash
# Create the portfolio database
createdb portfolio

# Or using psql
psql -c "CREATE DATABASE portfolio;"
```

### 6. Initialize Database Schema

```bash
npm run init-db
```

This creates the database tables, including `education`, and creates the first admin only when `admins` is empty and both `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set. The password must be at least 12 characters and is stored as a bcrypt hash. No default administrator credentials are created. After bootstrap, remove `ADMIN_PASSWORD` from the runtime environment; existing accounts are not reset by rerunning initialization.

### 7. Add starter portfolio content (optional)

For a fresh database, you can populate it with the repository's example portfolio content:

```bash
node server/seed.js
```

This script **deletes and replaces existing portfolio content**, including expertise entries, so run it only once on a new database or after backing up data you intend to keep. Education records are managed separately in the dashboard.

### 8. Start the Backend Server

```bash
cd server
npm run dev
```

The API will run on `http://localhost:5000`. Run the following frontend command from the repository root in another terminal:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/` for the portfolio and `http://localhost:8000/admin/index.html` for the dashboard.

### Admin Dashboard Access

1. **Dashboard URL:** The dashboard file is `admin/index.html`. For the local static server above, open `http://localhost:8000/admin/index.html`; on a static host serving this repository root, use `/admin/` or `/admin/index.html`.
2. **Log in:** Start the backend, then sign in with the administrator email and password associated with a row in the `admins` database table. There are no default credentials.
3. **Create the initial admin securely:** Before the first database initialization, set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` or your hosting provider's secret manager. Use a unique password of at least 12 characters. Run `npm run init-db` from the repository root. This bootstraps an account only if the `admins` table is empty; it does not reset or create additional accounts on subsequent runs. Remove the bootstrap password from the server environment afterward. Set a strong `JWT_SECRET` in the same environment.
4. **Manage education:** In the authenticated dashboard, choose **Education** to view records, add a record, edit its details, or delete it. Institution and qualification are required; dates, field of study, and description are optional.
5. **Manage degree certificates:** In the education form, either provide an HTTPS certificate URL or upload one PDF, JPEG, PNG, or WebP file (maximum 5 MB). Uploads are stored outside the public web root in `server/private_uploads/education/`; only authenticated admin requests can upload, replace, or delete them. The public portfolio exposes a **View Certificate** link that opens uploaded files inline in a new tab. Since a certificate made available to visitors can still be saved by browser or network tools, the link is view-oriented, not download-proof. Back up the private upload directory and keep it persistent when deploying.
6. **Database setup:** `npm run init-db` creates the `education` table along with the existing portfolio tables. No separate migration command is required. The server must have write access to its private upload directory for file certificates.
7. **Edit the rest of the portfolio:** Use **Hero**, **About**, **Skills**, **Projects**, **Expertise**, **Website Content**, **Testimonials**, **Contact**, and **Social Links** to update the existing sections. The theme button in the upper-right switches between light and dark mode and remembers the preference in that browser.

On local pages at `localhost`, the frontend calls the API at `http://localhost:5000/api`. On other hosts it uses the same-origin `/api` path, so production hosting should reverse-proxy `/api` to the Express server. Production startup rejects the development JWT secret and requires a `JWT_SECRET` of at least 32 characters.

## API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/hero` | Get hero section data |
| GET | `/api/about` | Get about section data |
| GET | `/api/about/quick-facts` | Get quick facts list |
| GET | `/api/skills` | Get all skills |
| GET | `/api/projects` | Get all projects |
| GET | `/api/projects/:id` | Get single project |
| GET | `/api/education` | Get education records |
| GET | `/api/education/:id/certificate` | View an uploaded certificate inline |
| GET | `/api/site-content` | Get editable website copy and presentation settings |
| GET | `/api/expertise` | Get expertise cards |
| GET | `/api/testimonials` | Get all testimonials |
| GET | `/api/contact` | Get contact information |
| GET | `/api/social` | Get social media links |
| GET | `/api/health` | Health check |

### Admin Endpoints

All write operations listed below require `Authorization: Bearer <JWT>` except the login request. The verify endpoint requires a JWT as well.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login (returns a JWT) |
| POST | `/api/admin/verify` | Verify the supplied JWT |
| POST | `/api/admin/change-password` | Change admin password (JWT required) |
| POST | `/api/education` | Create an education record (JWT required) |
| PUT | `/api/education/:id` | Update an education record (JWT required) |
| DELETE | `/api/education/:id` | Delete an education record and its uploaded certificate (JWT required) |
| PUT | `/api/site-content` | Update website copy and presentation settings (JWT required) |
| POST | `/api/expertise` | Create an expertise card (JWT required) |
| PUT | `/api/expertise/:id` | Update an expertise card (JWT required) |
| DELETE | `/api/expertise/:id` | Delete an expertise card (JWT required) |
| POST | `/api/hero` | Update hero section |
| DELETE | `/api/hero` | Delete hero data |
| POST | `/api/about` | Update about section |
| POST | `/api/about/quick-facts` | Create/update quick fact |
| DELETE | `/api/about/quick-facts/:id` | Delete quick fact |
| POST | `/api/skills` | Create skill |
| PUT | `/api/skills/:id` | Update skill |
| DELETE | `/api/skills/:id` | Delete skill |
| POST | `/api/projects` | Create project |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |
| POST | `/api/testimonials` | Create testimonial |
| PUT | `/api/testimonials/:id` | Update testimonial |
| DELETE | `/api/testimonials/:id` | Delete testimonial |
| POST | `/api/contact` | Update contact info |
| POST | `/api/social` | Create social link |
| PUT | `/api/social/:id` | Update social link |
| DELETE | `/api/social/:id` | Delete social link |

## Customization

### Frontend

- Use the **Admin Dashboard** to update portfolio information, section copy, profile image URL, and résumé URL.
- Modify `style.css` and `index.html` directly for design, layout, and structural changes.
- The admin light/dark theme is a dashboard-only preference saved in the current browser.

### Dynamic Content

Portfolio content is stored in PostgreSQL and can be changed through the authenticated Admin Dashboard. Use **Website Content** for browser title and description, section headings and introductions, hero buttons and résumé link, profile image, quotes, contact form labels, and footer copy. Use the other dashboard sections for their structured records:

- Hero section (greeting, name, title, subtitle, description, availability)
- About section (title, description, quick facts and statistics)
- Skills (name, icon, sort order)
- Projects (title, description, image, tags, live/demo links)
- Expertise cards (title, description, icon, display order)
- Education (institution, qualification, study details, dates, description, certificate)
- Testimonials (quote, client name, company)
- Contact information (email, phone, location)
- Social media links (platform, URL, icon)

The light/dark theme preference applies to the admin dashboard and is stored locally in the browser; it does not change the public site's theme.

## Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers

## Troubleshooting

### Backend won't start

- Ensure PostgreSQL is running: `pg_isready`
- Check `server/.env` has correct `DATABASE_URL`
- Verify the database exists: `psql -l | grep portfolio`
- Check port 5000 is not in use: `lsof -i :5000`

### Admin login fails

- Ensure backend server is running
- Check database was initialized: `npm run init-db`
- Ensure the admin account exists; bootstrap the first account with `ADMIN_EMAIL` and `ADMIN_PASSWORD` before running `npm run init-db`.
- For an existing installation created with the former default password, change it immediately in **Admin Dashboard → Settings**.
- Check browser console for CORS errors

### Frontend not loading dynamic content

- The frontend gracefully falls back to static HTML if the API is unavailable
- Ensure backend is running on `http://localhost:5000`
- Check browser console for API errors

## License

This project is open source and available under the [MIT License](LICENSE).

## Contact

- **Email**: otwanemark003@gmail.com
- **LinkedIn**: [Mark Otwane](https://www.linkedin.com/in/mark-otwane-800871349)
- **GitHub**: [@MarkOtwane](https://github.com/MarkOtwane)

---

Built by Mark Otwane
