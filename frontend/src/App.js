import React, { useState, useEffect } from 'react';
import AskQuery from './components/AskQuery';
import ProductList from './components/ProductList';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isFromAsk, setIsFromAsk] = useState(false);
  const [currentQuery, setCurrentQuery] = useState('');
  const [summary, setSummary] = useState('');
  const [reasoning, setReasoning] = useState('');

  // Fetch initial product list on component mount
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      setSummary('');
      setReasoning('');
      setIsFromAsk(false);

      const response = await fetch(`${API_BASE_URL}/api/products`);
      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status}`);
      }

      const data = await response.json();
      setProducts(data.data || []);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(`Unable to load products. Make sure the backend is running on ${API_BASE_URL}`);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuery = async (query) => {
    try {
      setLoading(true);
      setError(null);
      setCurrentQuery(query);
      setSummary('');
      setReasoning('');

      const response = await fetch(`${API_BASE_URL}/api/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to process query');
      }

      setProducts(data.products || []);
      setSummary(data.summary || '');
      setReasoning(data.reasoning || '');
      setIsFromAsk(true);
    } catch (err) {
      console.error('Error processing query:', err);
      setError(err.message || 'Failed to process your query. Please try again.');
      setProducts([]);
      setIsFromAsk(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>🛍️ Product Discovery AI</h1>
          <p>Find products using natural language powered by AI</p>
        </div>
      </header>

      <main className="app-main">
        <AskQuery onSubmit={handleAskQuery} loading={loading} />

        {currentQuery && isFromAsk && (
          <div className="query-results-info">
            <div className="query-badge">Query: "{currentQuery}"</div>
            {summary && (
              <div className="ai-summary">
                <h3>AI Summary</h3>
                <p>{summary}</p>
                {reasoning && (
                  <details>
                    <summary>📋 Detailed Reasoning</summary>
                    <p>{reasoning}</p>
                  </details>
                )}
              </div>
            )}
          </div>
        )}

        <ProductList
          products={products}
          loading={loading}
          error={error}
          isFromAsk={isFromAsk}
        />

        {!isFromAsk && !loading && products.length > 0 && (
          <button className="reset-button" onClick={fetchProducts}>
            ↻ Reset to Full Catalog
          </button>
        )}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <p>🚀 Built with React, Node.js, and OpenAI API</p>
          <p>Backend running on: <code>{API_BASE_URL}</code></p>
        </div>
      </footer>
    </div>
  );
}

export default App;
