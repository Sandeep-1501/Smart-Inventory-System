/**
 * Store Type Configuration for Inventra
 * Defines store types and their associated categories
 */

export const STORE_TYPES = {
  GROCERY: 'Grocery',
  MEDICINE: 'Medicine',
  ELECTRONICS: 'Electronics',
};

export const STORE_CATEGORIES = {
  Grocery: [
    'Fruits',
    'Vegetables',
    'Dairy',
    'Bakery',
    'Snacks',
  ],
  Medicine: [
    'Tablets',
    'Syrups',
    'Vitamins',
    'First Aid',
    'Personal Care',
  ],
  Electronics: [
    'Mobile',
    'Laptop',
    'Accessories',
    'Smart Devices',
  ],
};

export const STORE_ICONS = {
  Grocery: '🛒',
  Medicine: '💊',
  Electronics: '📱',
};

export const STORE_DESCRIPTIONS = {
  Grocery: 'Manage fruits, vegetables, dairy, bakery, and snacks inventory',
  Medicine: 'Manage tablets, syrups, vitamins, first aid, and personal care products',
  Electronics: 'Manage mobile, laptop, accessories, and smart devices inventory',
};

/**
 * Get categories for a store type
 */
export const getCategoriesForStoreType = (storeType) => {
  return STORE_CATEGORIES[storeType] || [];
};

/**
 * Get icon for a store type
 */
export const getStoreIcon = (storeType) => {
  return STORE_ICONS[storeType] || '📦';
};

/**
 * Get description for a store type
 */
export const getStoreDescription = (storeType) => {
  return STORE_DESCRIPTIONS[storeType] || 'Manage your inventory';
};
