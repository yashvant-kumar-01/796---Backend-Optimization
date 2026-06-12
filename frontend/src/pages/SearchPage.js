import React, { useState, useCallback } from 'react';
import { searchProducts } from '../utils/api';

function SearchPage() {
  const [query, setQuery]       = useState('');
  const [results, setResults]   = useState([]);
  const [total, setTotal]       = useState(0);
  const [loading, setLoading]   = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError]       = useState('');
  const [timeTaken, setTimeTaken] = useState(null);

  const handleSearch = useCallback(async (e) => {
    e?.preventDefault();
    if (!query.trim() || query.length < 2) {
      setError('Please enter at least 2 characters.');
      return;
    }
    setError(''); setLoading(true); setSearched(true);
    const start = Date.now();
    try {
      const { data } = await searchProducts({ q: query, limit: 20 });
      setResults(data.products);
      setTotal(data.total);
      setTimeTaken(Date.now() - start);
    } catch (err) {
      if (err.response?.status === 429) {
        setError('⚠️ Search rate limit hit! Max 30 searches/minute. Please wait.');
      } else {
        setError(err.response?.data?.message || 'Search failed.');
      }
    } finally {
      setLoading(false);
    }
  }, [query]);

  return (
    <div>
      <h1 className="page-title">🔍 Fast Product Search</h1>
      <p className="page-subtitle">
        Powered by MongoDB Text Index — searches name, description & category simultaneously
      </p>

      <div className="alert alert-info" style={{ fontSize: '0.85rem' }}>
        🛡️ <strong>Rate Limited:</strong> Max 30 searches/minute to prevent abuse
        &nbsp;·&nbsp; ⚡ <strong>Optimized:</strong> MongoDB text index with relevance scoring
      </div>

      <form onSubmit={handleSearch} className="search-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search products by name, description, or category..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? '⏳' : '🔍'} Search
        </button>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      {searched && !loading && (
        <div style={{ marginBottom: 16 }}>
          <span className="text-muted" style={{ fontSize: '0.9rem' }}>
            Found <strong>{total}</strong> result{total !== 1 ? 's' : ''} for "{query}"
            {timeTaken && <span style={{ marginLeft: 8 }}>⚡ {timeTaken}ms</span>}
          </span>
        </div>
      )}

      {loading ? (
        <div className="spinner" />
      ) : results.length === 0 && searched ? (
        <div className="card text-center" style={{ padding: 40 }}>
          <div style={{ fontSize: '2.5rem' }}>😕</div>
          <p className="text-muted mt-4">No products found for "{query}". Try a different term.</p>
        </div>
      ) : (
        <div className="card-grid">
          {results.map(p => (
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
                  {p.description?.substring(0, 80)}
                </p>
                <div className="flex-between">
                  <span className="product-price">₹{p.price?.toLocaleString()}</span>
                  <span className="badge badge-success">In Stock: {p.stock}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPage;
