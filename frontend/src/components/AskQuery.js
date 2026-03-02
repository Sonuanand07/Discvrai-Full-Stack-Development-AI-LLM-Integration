import React, { useState } from 'react';
import '../styles/AskQuery.css';

const AskQuery = ({ onSubmit, loading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSubmit(query);
      setQuery('');
    }
  };

  const exampleQueries = [
    '💻 Show me budget-friendly electronics',
    '🎮 What laptop is best for gaming?',
    '📱 I need a portable gadget',
    '🎥 Professional camera for video production',
    '⚙️ Mechanical keyboard for gaming',
    '⌚ Fitness tracker with long battery'
  ];

  const handleExampleClick = (example) => {
    const cleanQuery = example.replace(/^[^A-Za-z]*/, '').trim();
    setQuery(cleanQuery);
  };

  return (
    <div className="ask-query-container">
      <div className="ask-card">
        <h1>🤖 Ask About Products</h1>
        <p className="subtitle">Use natural language to find products that match your needs</p>

        <form onSubmit={handleSubmit} className="ask-form">
          <div className="input-group">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything like: 'What laptop should I get for gaming?'"
              disabled={loading}
              className="query-input"
            />
            <button
              type="submit"
              disabled={!query.trim() || loading}
              className="ask-button"
            >
              {loading ? '⏳ Thinking...' : '🔍 Ask'}
            </button>
          </div>
        </form>

        <div className="examples">
          <p className="examples-title">Try these queries:</p>
          <div className="examples-grid">
            {exampleQueries.map((example, idx) => (
              <button
                key={idx}
                className="example-chip"
                onClick={() => handleExampleClick(example)}
                disabled={loading}
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AskQuery;
