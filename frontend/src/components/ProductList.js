import React, { useState, useEffect } from 'react';
import '../styles/ProductList.css';

const ProductList = ({ products, loading, error, isFromAsk }) => {
  if (loading) {
    return (
      <div className="product-list-container">
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading products...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="product-list-container">
        <div className="error">
          <p>❌ {error}</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="product-list-container">
        <div className="empty-state">
          <p>💡 {isFromAsk ? 'No products matched your query. Try a different search!' : 'No products found. Try browsing or asking a question!'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="product-list-container">
      <h2>{isFromAsk ? 'Search Results' : 'Product Catalog'}</h2>
      <div className="products-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};

const ProductCard = ({ product }) => {
  return (
    <div className="product-card">
      <div className="card-header">
        <h3>{product.name}</h3>
        <span className="category-badge">{product.category}</span>
      </div>
      <div className="card-content">
        <p className="description">{product.description}</p>
        <div className="tags">
          {product.tags && product.tags.map((tag, idx) => (
            <span key={idx} className="tag">{tag}</span>
          ))}
        </div>
      </div>
      <div className="card-footer">
        <span className="price">${product.price.toFixed(2)}</span>
        <span className="product-id">ID: {product.id}</span>
      </div>
    </div>
  );
};

export default ProductList;
