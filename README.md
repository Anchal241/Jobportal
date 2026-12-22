# CareerBridge — MERN Stack Job Portal System

A full-stack **Job Portal System** built strictly using the **MERN Stack** (**MongoDB, Express.js, React.js, Node.js**) with Mongoose, JWT authentication, bcrypt password hashing, role-based access control, resume file uploads, and responsive pure CSS styling.

## Technology Stack

- **MongoDB** & **Mongoose** — Cloud/Local NoSQL database & schema modeling
- **Express.js** & **Node.js** — RESTful API backend with validation, JWT auth, and Multer file uploads
- **React.js** (Vite + React Router) — Single-page frontend application
- **CSS3** — Custom responsive design system (no external UI framework)
- **GitHub** — Version control
- **Render** — Cloud deployment

## Folder Structure

```text
fsd/
├── client/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, JobCard, SearchBar, StatusBadge, Alert, Loader, ProtectedRoute
│   │   ├── constants/       # Job types, categories, application statuses
│   │   ├── context/         # AuthContext (JWT + user session state)
│   │   ├── pages/           # 11 pages (Home, Register, Login, Jobs, JobDetails, Dashboards, PostJob, Applications, Profile)
│   │   ├── services/        # Axios API client & URL helpers
│   │   ├── styles/          # Pure CSS styling (index.css)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── config/              # MongoDB connection (db.js)
│   ├── controllers/         # Auth, User, Job, Application controllers
│   ├── middleware/          # JWT auth, role checks, Multer uploads, validation, error handler
│   ├── models/              # User, Job, Application Mongoose schemas
│   ├── routes/              # REST API routes
│   ├── uploads/resumes/     # Uploaded PDF/DOC/DOCX resumes
│   ├── .env.example
│   ├── package.json
│   ├── seed.js              # Optional sample data seeder
│   └── server.js            # Express app & production static server
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Quick Start (Local Development)

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```
2. **Configure environment variables:**
   Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`, `JWT_SECRET`, and `PORT=5000`.
3. **(Optional) Seed sample jobs and the demo admin account:**
   ```bash
   npm --prefix server run seed
   ```
   Demo admin login: `admin@careerbridge.local` / `Admin123!`. You can override these values with `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` before seeding.
4. **Run Backend & Frontend (in two terminals):**
   ```bash
   # Terminal 1 (Backend on http://localhost:5000)
   npm run dev:server

   # Terminal 2 (Frontend on http://localhost:5173)
   npm run dev:client
   ```

## Deployment (Render API + Netlify client)

1. Push this repository to GitHub. Do not commit `.env` files or real credentials.
2. In Render, create a **Blueprint** from the repository and apply `render.yaml`.
   Set `MONGODB_URI` to your MongoDB Atlas connection string and set `CLIENT_URL`
   to the Netlify site URL once it exists. Render generates `JWT_SECRET` from
   the blueprint. Opening the Render service root redirects to `CLIENT_URL`;
   the API health check is `/api/health`.
3. In Netlify, import the same GitHub repository. `netlify.toml` configures the
   client build and SPA fallback. Set `VITE_API_URL` to
   `https://<your-render-service>.onrender.com/api` and deploy.
4. Copy the deployed Netlify site URL into Render's `CLIENT_URL` environment
   variable, then redeploy the Render service. If you change `VITE_API_URL`,
   trigger a new Netlify deploy as well.

Resume uploads are stored on the server's local filesystem. Render's free
service filesystem is ephemeral, so uploaded resumes may be lost after a
restart or redeploy; use persistent/object storage before relying on uploaded
files in production.
