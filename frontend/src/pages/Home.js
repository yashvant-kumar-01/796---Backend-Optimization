import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHealth } from '../utils/api';

function Home() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHealth()
      .then(r => setHealth(r.data))
      .catch(() => setHealth({ status: 'offline' }))
      .finally(() => setLoading(false));
  }, []);

  const features = [
    { icon: '🛡️', title: 'Rate Limiter Middleware', desc: 'Global, Auth, Search & API rate limiters to prevent abuse and brute-force attacks.' },
    { icon: '☁️', title: 'Deploy to Render/EC2',   desc: 'render.yaml config + automated EC2 bash deploy script with PM2 & Nginx.' },
    { icon: '⚡', title: 'Frontend on Netlify/Vercel', desc: 'netlify.toml with SPA redirect rules. Vercel config in comments.' },
    { icon: '🔐', title: 'Environment Variables',   desc: '.env.example for both frontend & backend. Secrets kept out of version control.' },
    { icon: '📈', title: 'MongoDB Indexes',          desc: 'Text, compound, and single-field indexes on products, users, orders, auctions for fast queries.' },
    { icon: '🔍', title: 'Fast Search API',          desc: 'MongoDB $text search with relevance scoring + prefix-match suggestions endpoint.' },
  ];

  return (
    <div>
      <div style={{ textAlign: 'center', padding: '40px 0 32px' }}>
        <h1 className="page-title" style={{ fontSize: '2.2rem' }}>
          Task 796 — Backend Optimization
        </h1>
        <p className="page-subtitle" style={{ maxWidth: 600, margin: '0 auto 24px' }}>
          MERN Stack Internship Project: Rate Limiter · Render/EC2 Deploy · Netlify/Vercel Frontend
          · Environment Variables · MongoDB Indexes for Fast Search
        </p>

        {/* Server Health Status */}
        <div className="card" style={{ maxWidth: 400, margin: '0 auto 32px', display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
          {loading ? (
            <span className="text-muted">Checking server health...</span>
          ) : (
            <>
              <span className={`status-dot ${health?.status === 'healthy' ? 'green' : 'red'}`} />
              <span style={{ fontWeight: 600 }}>
                Backend: {health?.status === 'healthy' ? '✅ Healthy' : '❌ Offline'}
              </span>
              {health?.uptime && (
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                  Uptime: {health.uptime}
                </span>
              )}
            </>
          )}
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/products" className="btn btn-primary">Browse Products</Link>
          <Link to="/search"   className="btn btn-outline">🔍 Search Products</Link>
          <Link to="/register" className="btn btn-success">Get Started</Link>
        </div>
      </div>

      {/* Features Grid */}
      <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 16 }}>
        ✅ Optimization Features Implemented
      </h2>
      <div className="card-grid">
        {features.map((f, i) => (
          <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '2rem' }}>{f.icon}</div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{f.title}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>{f.desc}</div>
          </div>
        ))}
      </div>

      {/* Tech Stack */}
      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 12 }}>🛠 Tech Stack</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'React', 'React Router', 'Axios',
            'express-rate-limit', 'helmet', 'compression', 'JWT', 'bcryptjs', 'Render', 'EC2', 'Netlify', 'Vercel'
          ].map(t => (
            <span key={t} className="badge badge-primary">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;
