import React from 'react';
import { STORE_TYPES, STORE_ICONS, STORE_DESCRIPTIONS } from '../utils/storeConfig';

const StoreTypeSelector = ({ selectedType, onSelectType, disabled = false }) => {
  const storeTypes = Object.values(STORE_TYPES);

  return (
    <div style={styles.container}>
      <label style={styles.label}>Select Store Type</label>
      <p style={styles.description}>Choose the type of business to manage inventory</p>
      
      <div style={styles.grid}>
        {storeTypes.map((type) => (
          <button
            key={type}
            onClick={() => onSelectType(type)}
            disabled={disabled}
            style={{
              ...styles.card,
              ...(selectedType === type ? styles.cardSelected : styles.cardUnselected),
              ...(disabled ? styles.cardDisabled : {}),
            }}
          >
            <div style={styles.icon}>{STORE_ICONS[type]}</div>
            <h3 style={styles.title}>{type}</h3>
            <p style={styles.subdesc}>{STORE_DESCRIPTIONS[type]}</p>
            {selectedType === type && (
              <div style={styles.checkmark}>✓</div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: '100%',
    marginBottom: '24px',
  },
  label: {
    display: 'block',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: '8px',
  },
  description: {
    fontSize: '0.85rem',
    color: '#64748b',
    marginBottom: '16px',
    margin: '0 0 16px 0',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '16px',
    width: '100%',
  },
  card: {
    padding: '20px 16px',
    borderRadius: '14px',
    border: '2px solid #e2e8f0',
    background: '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    position: 'relative',
    minHeight: '160px',
    justifyContent: 'center',
  },
  cardSelected: {
    borderColor: '#22c55e',
    backgroundColor: '#f0fdf4',
    boxShadow: '0 0 0 4px rgba(34, 197, 94, 0.1)',
  },
  cardUnselected: {
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  cardDisabled: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  icon: {
    fontSize: '2.4rem',
    marginBottom: '12px',
  },
  title: {
    fontSize: '1rem',
    fontWeight: '700',
    color: '#0f172a',
    margin: '0 0 6px 0',
  },
  subdesc: {
    fontSize: '0.75rem',
    color: '#64748b',
    margin: '0',
    lineHeight: '1.3',
  },
  checkmark: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    width: '24px',
    height: '24px',
    borderRadius: '50%',
    background: '#22c55e',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '0.9rem',
  },
};

export default StoreTypeSelector;
