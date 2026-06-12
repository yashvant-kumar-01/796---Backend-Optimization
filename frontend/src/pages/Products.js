import React, { useEffect, useState } from 'react';
import { getProducts, createProduct } from '../utils/api';

const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'];

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [total, setTotal]       = useState(0);
  const [page, setPage]         = useState(1);
  const [category, setCategory] = useState('All');
  const [sort, setSort]         = useState('-createdAt');
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    stock: ''
  });

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      await createProduct({
        ...formData,
        price: Number(formData.price),
        stock: Number(formData.stock)
      });
      alert('✅ Product added successfully!');
      setShowForm(false);
      setFormData({ name: '', description: '', price: '', category: 'Electronics', stock: '' });
      // Refresh products
      setPage(1);
      setLoading(true);
      const params = { page: 1, limit: 12, sort };
      if (category !== 'All') params.category = category;
      const r = await getProducts(params);
      setProducts(r.data.products);
      setTotal(r.data.total);
      setLoading(false);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to add product');
    }
  };

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12, sort };
    if (category !== 'All') params.category = category;

    getProducts(params)
      .then(r => { setProducts(r.data.products); setTotal(r.data.total); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, category, sort]);

  const totalPages = Math.ceil(total / 12);

  return (
    <div>
      <h1 className="page-title">🛍️ Products</h1>
      <div className="flex-between" style={{ alignItems: 'center', marginBottom: 24 }}>
        <p className="page-subtitle" style={{ marginBottom: 0 }}>Browse all available products ({total} total)</p>
        {(user.role === 'seller' || user.role === 'admin') && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Product'}
          </button>
        )}
      </div>

      {/* Add Product Form */}
      {showForm && (
        <div className="card mb-4" style={{ background: 'var(--bg)', border: '2px dashed var(--primary)' }}>
          <h3 style={{ marginBottom: 16 }}>➕ Add New Product</h3>
          <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <input className="form-control" placeholder="Product Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              <select className="form-control" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <input className="form-control" type="number" min="0" placeholder="Price (₹)" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
              <input className="form-control" type="number" min="0" placeholder="Stock Quantity" required value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} />
            </div>
            <textarea className="form-control" placeholder="Description" rows="3" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Save Product</button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-4" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div>
          <label style={{ fontWeight: 600, fontSize: '0.85rem', marginRight: 8 }}>Category:</label>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => { setCategory(c); setPage(1); }}
              className="btn btn-sm"
              style={{
                marginRight: 4,
                background: category === c ? 'var(--primary)' : 'transparent',
                color: category === c ? '#fff' : 'var(--text)',
                border: '1px solid var(--border)'
              }}>
              {c}
            </button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <label style={{ fontWeight: 600, fontSize: '0.85rem', marginRight: 8 }}>Sort:</label>
          <select className="form-control" value={sort}
            onChange={e => setSort(e.target.value)}
            style={{ width: 'auto', display: 'inline-block' }}>
            <option value="-createdAt">Newest First</option>
            <option value="price">Price: Low to High</option>
            <option value="-price">Price: High to Low</option>
            <option value="-rating">Top Rated</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="spinner" />
      ) : products.length === 0 ? (
        <div className="card text-center" style={{ padding: 48 }}>
          <div style={{ fontSize: '3rem' }}>📦</div>
          <p className="text-muted mt-4">No products found. Start by adding some!</p>
        </div>
      ) : (
        <div className="card-grid">
          {products.map(p => (
            <div key={p._id} className="product-card">
              <div className="product-card-img">
                {p.category === 'Electronics' ? '💻' :
                 p.category === 'Clothing'    ? '👕' :
                 p.category === 'Books'       ? '📚' :
                 p.category === 'Sports'      ? '⚽' :
                 p.category === 'Home'        ? '🏠' : '📦'}
              </div>
              <div className="product-card-body">
                <span className="badge badge-primary">{p.category}</span>
                <h3 style={{ margin: '8px 0 4px', fontSize: '1rem', fontWeight: 600 }}>{p.name}</h3>
                <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: 8 }}>
                  {p.description?.substring(0, 60)}...
                </p>
                <div className="flex-between">
                  <span className="product-price">₹{p.price?.toLocaleString()}</span>
                  <span className={`badge ${p.stock > 0 ? 'badge-success' : 'badge-danger'}`}>
                    {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                  </span>
                </div>
                <p className="text-muted" style={{ fontSize: '0.78rem', marginTop: 6 }}>
                  Seller: {p.seller?.name || 'Unknown'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          <button className="btn btn-outline btn-sm"
            disabled={page === 1} onClick={() => setPage(p => p - 1)}>← Prev</button>
          <span style={{ padding: '6px 12px', fontWeight: 600 }}>
            Page {page} of {totalPages}
          </span>
          <button className="btn btn-outline btn-sm"
            disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Next →</button>
        </div>
      )}
    </div>
  );
}

export default Products;
