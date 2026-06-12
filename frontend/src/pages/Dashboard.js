import React, { useEffect, useState } from 'react';
import { getHealth } from '../utils/api';

function Dashboard() {
  const user     = JSON.parse(localStorage.getItem('user') || '{}');
  const [health, setHealth]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getHealth()
      .then(r => setHealth(r.data))
      .catch(() => setHealth({ status: 'offline' }))
      .finally(() => setLoading(false));

    const interval = setInterval(() => {
      getHealth().then(r => setHealth(r.data)).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const rateLimiters = [
    { name: 'Global',  route: '/api/*',      limit: '200 req / 15 min',  purpose: 'All API routes' },
    { name: 'Auth',    route: '/api/auth/',   limit: '10 req / 15 min',   purpose: 'Brute-force protection' },
    { name: 'Search',  route: '/api/search/', limit: '30 req / 1 min',    purpose: 'Prevent scraping' },
    { name: 'API v1',  route: '/api/v1/',     limit: '100 req / 10 min',  purpose: 'General endpoints' },
    { name: 'Upload',  route: '/api/upload/', limit: '20 req / 1 hour',   purpose: 'File upload abuse' },
  ];

  const indexes = [
    { collection: 'products', index: 'product_text_search', type: 'Text',     fields: 'name, description, category' },
    { collection: 'products', index: 'category_price_idx',  type: 'Compound', fields: 'category + price' },
    { collection: 'products', index: 'seller_date_idx',     type: 'Compound', fields: 'seller + createdAt' },
    { collection: 'users',    index: 'email_unique_idx',    type: 'Unique',    fields: 'email' },
    { collection: 'orders',   index: 'buyer_date_idx',      type: 'Compound', fields: 'buyer + createdAt' },
    { collection: 'auctions', index: 'auction_end_status_idx', type: 'Compound', fields: 'endTime + status' },
  ];

  return (
    <div>
      <h1 className="page-title">📊 Dashboard</h1>
      <p className="page-subtitle">Welcome back, {user.name}! Role: <strong>{user.role}</strong></p>

      {/* Server Health */}
      <div className="card mb-4">
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🖥️ Server Health</h3>
        {loading ? <div className="spinner" style={{ margin: '20px auto' }} /> : (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">
                <span className={`status-dot ${health?.status === 'healthy' ? 'green' : 'red'}`}
                  style={{ display: 'block', margin: '0 auto 4px' }} />
                {health?.status === 'healthy' ? 'UP' : 'DOWN'}
              </div>
              <div className="stat-label">Server Status</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{health?.uptime || '—'}</div>
              <div className="stat-label">Uptime</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{health?.database || '—'}</div>
              <div className="stat-label">MongoDB</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{health?.memory?.used || '—'}</div>
              <div className="stat-label">Memory Used</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{health?.environment || '—'}</div>
              <div className="stat-label">Environment</div>
            </div>
          </div>
        )}
      </div>

      {/* Rate Limiters Table */}
      <div className="card mb-4">
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🛡️ Rate Limiter Configuration</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg)' }}>
                {['Limiter', 'Route', 'Limit', 'Purpose'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '2px solid var(--border)', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rateLimiters.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 12px' }}><span className="badge badge-primary">{r.name}</span></td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: '0.82rem' }}>{r.route}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--primary)' }}>{r.limit}</td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{r.purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MongoDB Indexes */}
      <div className="card mb-4">
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>📈 MongoDB Indexes (Fast Search)</h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg)' }}>
                {['Collection', 'Index Name', 'Type', 'Fields'].map(h => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', borderBottom: '2px solid var(--border)', fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {indexes.map((idx, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 600 }}>{idx.collection}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', fontSize: '0.82rem' }}>{idx.index}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span className={`badge ${
                      idx.type === 'Text'     ? 'badge-success' :
                      idx.type === 'Unique'   ? 'badge-warning' :
                      idx.type === 'Compound' ? 'badge-primary' : 'badge-primary'
                    }`}>{idx.type}</span>
                  </td>
                  <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{idx.fields}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deployment Guide */}
      <div className="card">
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🚀 Deployment Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          {[
            { icon: '☁️', name: 'Render',   desc: 'render.yaml in backend/',    status: 'Ready' },
            { icon: '🖥️', name: 'EC2',      desc: 'ec2-deploy.sh bash script',  status: 'Ready' },
            { icon: '▲',  name: 'Vercel',   desc: 'vercel.json config',         status: 'Ready' },
            { icon: '🟢', name: 'Netlify',  desc: 'netlify.toml in frontend/',  status: 'Ready' },
          ].map(d => (
            <div key={d.name} className="card" style={{ border: '2px solid var(--border)', boxShadow: 'none' }}>
              <div style={{ fontSize: '1.8rem', marginBottom: 6 }}>{d.icon}</div>
              <div style={{ fontWeight: 700 }}>{d.name}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 6 }}>{d.desc}</div>
              <span className="badge badge-success">{d.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
