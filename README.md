# Task 796 — Backend Optimization

**MERN Stack Internship Project**

## ✅ What's Implemented

| Feature | Status | Details |
|---|---|---|
| Rate Limiter Middleware | ✅ Done | Global, Auth, Search, API, Upload limiters |
| Deploy Backend to Render | ✅ Done | `backend/render.yaml` with full config |
| Deploy Backend to EC2 | ✅ Done | `backend/ec2-deploy.sh` with PM2 + Nginx |
| Deploy Frontend to Netlify | ✅ Done | `frontend/netlify.toml` with SPA redirect |
| Deploy Frontend to Vercel | ✅ Done | Config documented in netlify.toml comments |
| Setup Environment Variables | ✅ Done | `.env.example` for both frontend & backend |
| Optimize MongoDB Indexes for Fast Search | ✅ Done | Text, compound, unique indexes on all collections |

---

## 📁 Project Structure

```
796 - Backend Optimization/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection + createIndexes()
│   ├── middleware/
│   │   ├── rateLimiter.js     # All rate limiters
│   │   └── auth.js            # JWT protect middleware
│   ├── models/
│   │   ├── User.js
│   │   └── Product.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── searchRoutes.js    # Fast text search
│   │   ├── userRoutes.js
│   │   └── healthRoutes.js
│   ├── server.js              # Main server with all middlewares
│   ├── render.yaml            # Render deployment config
│   ├── ec2-deploy.sh          # AWS EC2 deploy script
│   ├── .env.example           # Environment variables template
│   └── package.json
│
└── frontend/
    ├── public/index.html
    ├── src/
    │   ├── components/Navbar.js
    │   ├── pages/
    │   │   ├── Home.js         # Server health + feature overview
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Products.js     # Paginated product listing
    │   │   ├── SearchPage.js   # Fast MongoDB text search UI
    │   │   └── Dashboard.js    # Rate limiters + indexes info
    │   ├── utils/api.js        # Axios instance + all API calls
    │   ├── index.css           # Global styles
    │   ├── index.js
    │   └── App.js
    ├── netlify.toml            # Netlify + Vercel deploy config
    ├── .env.example
    └── package.json
```

---

## 🚀 Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env — set your MONGO_URI and JWT_SECRET
npm run dev
# Server: http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local — set REACT_APP_API_URL if needed
npm start
# App: http://localhost:3000
```

---

## 🛡️ Rate Limiters

| Middleware | Route | Limit |
|---|---|---|
| `globalRateLimiter` | `/api/*` | 200 req / 15 min |
| `authRateLimiter` | `/api/auth/` | 10 req / 15 min |
| `searchRateLimiter` | `/api/search/` | 30 req / 1 min |
| `apiRateLimiter` | `/api/v1/` | 100 req / 10 min |
| `uploadRateLimiter` | `/api/upload/` | 20 req / hour |

---

## 📈 MongoDB Indexes

- **products**: Text index (name+description+category), compound indexes for category/price, seller, active status
- **users**: Unique email index, role index
- **orders**: buyer+date, seller+status compound indexes
- **auctions**: endTime+status compound index

---

## ☁️ Deployment

### Backend → Render
1. Push to GitHub
2. Render Dashboard → New Web Service → Connect repo
3. Render auto-detects `render.yaml`
4. Set `MONGO_URI` and `JWT_SECRET` in Environment tab
5. Deploy!

### Backend → EC2
```bash
chmod +x backend/ec2-deploy.sh
./backend/ec2-deploy.sh
```

### Frontend → Netlify
1. Push to GitHub
2. Netlify Dashboard → Import from Git
3. Set `REACT_APP_API_URL` environment variable
4. Deploy!

### Frontend → Vercel
```bash
cd frontend
npx vercel --prod
```
