import React from 'react';
import { getCategoriesForStoreType } from '../utils/storeConfig';

const CategorySelector = ({ storeType, selectedCategory, onSelectCategory, disabled = false }) => {
  const categories = getCategoriesForStoreType(storeType);

  if (!storeType || categories.length === 0) {
    return null;
  }

  return (
    <div style={styles.container}>
      <label style={styles.label}>Category</label>
      <select
        value={selectedCategory}
        onChange={(e) => onSelectCategory(e.target.value)}
        disabled={disabled}
        style={styles.select}
      >
        <option value="">Select a category...</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
    </div>
  );
};

const styles = {
  container: {
    width: '100%',
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: '8px',
  },
  select: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '0.95rem',
    color: '#0f172a',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: 'Inter, sans-serif',
    fontWeight: '500',
  },
};

export default CategorySelector;
