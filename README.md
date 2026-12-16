# CampusConnect 🎓

**A Full-Stack Campus Placement & Internship Management Platform**

CampusConnect is a web-based platform designed to connect students, recruiters, and administrators in one place. It simplifies the campus placement process by allowing students to explore opportunities, recruiters to manage job postings and applications, and administrators to manage the platform.

## 🚀 Features

### 👨‍🎓 Student Portal
- Student registration and secure login.
- Browse and search internship and job opportunities.
- Apply for jobs and internships.
- Save jobs for later.
- Track application status.
- Manage personal profile.
- Upload and manage resumes.
- Receive email notifications about applications.

### 🏢 Recruiter Portal
- Recruiter registration and login.
- Create and manage job postings.
- View applicants for posted jobs.
- Shortlist or reject applications.
- Access applicant resumes.
- Receive email notifications when students apply.

### 🛡️ Admin Portal
- Admin authentication.
- Manage students and recruiters.
- Manage companies and job postings.
- Monitor applications.
- Manage platform information through the admin dashboard.

### 🏬 Company Profiles
- View company information.
- Explore jobs associated with companies.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS | Styling and responsive UI |
| Lucide React | Icons |
| Node.js | Backend runtime |
| Express.js | REST API |
| PostgreSQL | Database |
| Prisma ORM | Database management |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Nodemailer | Email notifications |
| Neon | Cloud PostgreSQL hosting |

## 📁 Project Structure

```text
CampusConnect/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── routes/
│   ├── middleware/
│   ├── lib/
│   ├── prisma/
│   ├── generated/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/HARSHIKA-GANDHI1809/campusconnect-deploy.git
```

### 2. Setup Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

### 3. Setup Backend

Open another terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and configure your environment variables:

```env
DATABASE_URL=your_database_url
DIRECT_URL=your_direct_database_url
JWT_SECRET=your_jwt_secret
PORT=5000
EMAIL_USER=your_email
EMAIL_APP_PASSWORD=your_email_app_password
```

**Important:** Never upload your `.env` file or expose database credentials, JWT secrets, or email passwords on GitHub.

### 4. Configure Database

Configure PostgreSQL and Prisma using your database connection details.

Run the appropriate Prisma migration and client-generation commands for your project.

### 5. Start Backend

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

## 🔐 Security

- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based access control.
- Protected API routes.
- Resume file validation.
- Environment variables for sensitive configuration.

## 🌐 Deployment

- **Frontend:** Netlify
- **Database:** Neon PostgreSQL
- **Backend:** Deployment configuration in progress.

## 🎯 Project Objective

The objective of CampusConnect is to simplify campus recruitment by providing a centralized platform for students, recruiters, and administrators.

## 👩‍💻 Author

**Harshika Gandhi**

Computer Science / Information Technology Student

GitHub: [HARSHIKA-GANDHI1809](https://github.com/HARSHIKA-GANDHI1809)

---

⭐ If you find this project interesting, consider giving the repository a star!
