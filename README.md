# InkFlow — Full Stack Blogging Platform

InkFlow is a modern, responsive full-stack blogging and publishing platform built with **React, TypeScript, Tailwind CSS, and TipTap** on the frontend, and **Python FastAPI, SQLAlchemy 2.0, and MySQL 8** on the backend.

---

## Features

- **Authentication & Security**
  - User registration and login with **Argon2id** password hashing (`argon2-cffi`)
  - **JWT** access tokens (`PyJWT`) delivered via **HttpOnly, SameSite=Lax** cookies (with Bearer token support for API clients)
  - Protected dashboard routes and one-click logout
- **Blogging & Rich Text Editor**
  - Full Blog CRUD (`POST`, `GET`, `PUT`, `DELETE`) with strict user ownership enforcement
  - **TipTap** rich text editor (Bold, Italic, H2/H3 Headings, Bullet & Numbered Lists, Links)
  - Draft & Published workflow with confirmation prompts
  - Category organization with duplicate-name protection
- **Public Blogging Platform**
  - Unauthenticated `/explore` feed showing published articles across all authors
  - Search by title/content, category filtering, and pagination
  - Slug-based public article pages (`/explore/:slug`) where private drafts are never exposed
  - Public author profile pages (`/authors/:username`) with bio, avatar, post count, and likes received
- **Engagement & Analytics**
  - Blog likes (unique per user/blog) with optimistic UI updates and rollback
  - Comments on published posts with owner-only edit and delete controls
  - Real-time user-scoped Dashboard Overview & Analytics (`total_blogs`, `published_blogs`, `draft_blogs`, `total_views`, `total_likes`, `total_comments`, per-blog performance chart, and recent activity feed)

---

## Technology Stack

**Frontend**
- React 18 + TypeScript + Vite
- Tailwind CSS + Shadcn-style UI components
- Lucide React icons
- React Router v7
- Axios (`withCredentials: true`)
- TipTap Rich Text Editor

**Backend**
- Python 3.11+ & FastAPI
- SQLAlchemy 2.0 + PyMySQL
- Pydantic v2 & pydantic-settings
- Argon2 (`argon2-cffi`) & JWT (`PyJWT`)

**Database**
- MySQL 8 (`inkflow_db`)

---

## Project Structure

```text
InkFlow/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── dependencies.py      # JWT auth dependencies (cookie + Bearer)
│   │   │   └── routes/              # health, auth, blogs, categories, public_blogs, engagement, users, analytics
│   │   ├── core/                    # Settings (config.py) & Argon2/JWT security (security.py)
│   │   ├── db/                      # Base, session, safe init_db migrations
│   │   ├── models/                  # User, BlogPost, Category, Like, Comment
│   │   ├── schemas/                 # Pydantic request/response schemas
│   │   ├── services/                # Business logic & SQL aggregations
│   │   └── main.py                  # FastAPI entry point, CORS, lifespan
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── assets/                  # InkFlowLogo
│   │   ├── components/              # Sidebar, Navbar, StatCard, RichTextEditor, BlogPerformanceChart, UI primitives
│   │   ├── context/                 # AuthContext
│   │   ├── layouts/                 # DashboardLayout & PublicLayout
│   │   ├── pages/                   # Explore, PublicBlogDetail, AuthorProfile, Overview, MyBlogs, Write, Edit, BlogDetail, Analytics, Settings, Login, Signup
│   │   └── services/                # Axios client & typed API services
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** 18+
- **Python** 3.11+
- **MySQL 8** running locally on `127.0.0.1:3306`

---

## MySQL Database Setup

Create the `inkflow_db` database and dedicated user in MySQL 8:

```sql
CREATE DATABASE IF NOT EXISTS inkflow_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'inkflow_user'@'localhost' IDENTIFIED BY 'your_strong_password';
CREATE USER IF NOT EXISTS 'inkflow_user'@'127.0.0.1' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON inkflow_db.* TO 'inkflow_user'@'localhost';
GRANT ALL PRIVILEGES ON inkflow_db.* TO 'inkflow_user'@'127.0.0.1';
FLUSH PRIVILEGES;
```

> Missing tables and columns are created safely on FastAPI startup via `init_db()`.

---

## Environment Configuration

### Backend (`backend/.env`)
```bash
cd backend
cp .env.example .env
```
Update `DB_USER`, `DB_PASSWORD`, `DB_NAME=inkflow_db`, and set a strong random `JWT_SECRET_KEY`. Never commit `.env`.

### Frontend (`frontend/.env`)
```bash
cd frontend
cp .env.example .env
```
Default:
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

> **Local Cookie Note:** Use matching hostnames (`http://127.0.0.1:5173` and `http://127.0.0.1:8000`) in local development so `SameSite=Lax` HttpOnly cookies are sent across ports.

---

## Backend Installation & Startup

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
./venv/bin/uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

- **API Root**: `http://127.0.0.1:8000/`
- **Health Check**: `http://127.0.0.1:8000/api/health`
- **Database Health Check**: `http://127.0.0.1:8000/api/health/db`
- **Interactive API Docs (Swagger UI)**: `http://127.0.0.1:8000/docs`

---

## Frontend Installation & Startup

```bash
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173/explore` (public feed) or `http://127.0.0.1:5173/login` (creator studio).

### Production Build
```bash
cd frontend
npm run build
```

---

## Testing Instructions

1. **Verify Health Endpoints**:
   ```bash
   curl http://127.0.0.1:8000/api/health
   curl http://127.0.0.1:8000/api/health/db
   ```
2. **Verify Frontend TypeScript & Production Build**:
   ```bash
   npm --prefix frontend run build
   ```
3. **Verify End-to-End Flows**:
   - Visit `/explore` without signing in to browse published articles, filter by category, and search.
   - Sign up at `/signup` or sign in at `/login`.
   - Create a draft in **Write Blog**, preview it in **My Blogs**, then publish it with confirmation.
   - Open the published post on `/explore/:slug` to test **Likes** and **Comments** (create, edit, delete).
   - Update your bio/avatar in **Settings** and view `/authors/:username`.
   - Check **Overview** and **Analytics** for live MySQL-backed engagement metrics.

---

## Screenshots

> Add screenshots of your local InkFlow workspace here once captured:
> - `docs/screenshots/explore.png` — Public Explore Feed & Category Filters
> - `docs/screenshots/dashboard.png` — Creator Overview & Analytics
> - `docs/screenshots/editor.png` — TipTap Rich Text Blog Editor
