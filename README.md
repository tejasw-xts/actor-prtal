# 🎬 Actor Portal

A professional MERN stack portal for actors, actresses, models, writers, and directors to register, login, and manage their profiles.

---

## 📁 Folder Structure

```
actor-portal/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, GetMe
│   │   └── profileController.js# CRUD + image upload
│   ├── middleware/
│   │   ├── authMiddleware.js   # JWT protect middleware
│   │   └── uploadMiddleware.js # Multer image upload
│   ├── models/
│   │   ├── User.js             # User schema (name, email, password, role)
│   │   └── Profile.js          # Profile schema (bio, skills, gallery, etc.)
│   ├── routes/
│   │   ├── authRoutes.js       # /api/auth
│   │   └── profileRoutes.js    # /api/profiles
│   ├── uploads/                # Uploaded images stored here
│   ├── .env                    # Environment variables
│   ├── server.js               # Express entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── auth/           # (extendable auth components)
    │   │   ├── profile/        # (extendable profile components)
    │   │   └── common/
    │   │       ├── Navbar.js
    │   │       └── PrivateRoute.js
    │   ├── context/
    │   │   └── AuthContext.js  # Global auth state
    │   ├── pages/
    │   │   ├── Home.js
    │   │   ├── Register.js
    │   │   ├── Login.js
    │   │   ├── Dashboard.js
    │   │   ├── EditProfile.js
    │   │   ├── Explore.js
    │   │   └── ProfileView.js
    │   ├── utils/
    │   │   └── api.js          # Axios instance
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    └── package.json
```

---

## 🚀 Setup & Run

### Prerequisites
- Node.js >= 16
- MongoDB running locally or MongoDB Atlas URI

### 1. Backend Setup
```bash
cd backend
npm install
# Edit .env and set your MONGO_URI and JWT_SECRET
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start
```

---

## 🔗 API Endpoints

| Method | Endpoint                  | Auth | Description              |
|--------|---------------------------|------|--------------------------|
| POST   | /api/auth/register        | No   | Register new user        |
| POST   | /api/auth/login           | No   | Login user               |
| GET    | /api/auth/me              | Yes  | Get current user         |
| GET    | /api/profiles             | No   | Get all public profiles  |
| GET    | /api/profiles/me          | Yes  | Get my profile           |
| PUT    | /api/profiles/me          | Yes  | Update my profile        |
| POST   | /api/profiles/me/avatar   | Yes  | Upload profile photo     |
| POST   | /api/profiles/me/gallery  | Yes  | Upload gallery images    |
| GET    | /api/profiles/:id         | No   | Get profile by ID        |

---

## 👥 Roles Supported
- Actor
- Actress
- Model
- Writer
- Director
