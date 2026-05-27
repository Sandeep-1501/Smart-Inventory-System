/**
 * Helper to dynamically load correct images (emojis) and background colors
 * for products across Grocery, Medicine/Pharmacy, and Electronics stores.
 */

export const getProductEmoji = (name = '', category = '', storeType = '') => {
  const n = name.toLowerCase().trim();
  const c = category.toLowerCase().trim();
  const st = (storeType || '').toLowerCase().trim();

  // 1. Medicine / Pharmacy Specifics
  if (st === 'pharmacy' || st === 'medicine') {
    if (n.includes('tablet') || n.includes('strip') || n.includes('dolo') || c === 'tablets') {
      return '💊'; // Tablet strip
    }
    if (n.includes('capsule')) {
      return '💊'; // Capsule
    }
    if (n.includes('syrup') || n.includes('bottle') || c === 'syrups') {
      return '🧴'; // Syrup bottle
    }
    if (n.includes('vitamin') || n.includes('supplement') || c === 'vitamins') {
      return '🌿'; // Vitamin supplement
    }
    if (n.includes('kit') || n.includes('medical') || c === 'first_aid') {
      return '🧰'; // Medical kit
    }
    if (n.includes('box') || n.includes('bandage') || n.includes('aid')) {
      return '🩹'; // Medicine box / patch
    }
    if (c === 'personal_care') {
      return '🧼'; // Soap / Personal care
    }
    return '💊';
  }

  // 2. Electronics Specifics
  if (st === 'electronics') {
    if (n.includes('phone') || n.includes('mobile') || c === 'mobile') {
      return '📱'; // Phone
    }
    if (n.includes('laptop') || n.includes('computer') || n.includes('pavillion') || c === 'laptop') {
      return '💻'; // Laptop
    }
    if (n.includes('smartwatch') || n.includes('watch') || c === 'smart_devices') {
      return '⌚'; // Smartwatch
    }
    if (n.includes('earbud') || n.includes('headphone') || n.includes('audio') || c === 'accessories') {
      return '🎧'; // Earbuds
    }
    return '📱';
  }

  // 3. Grocery Specifics (Default)
  if (n.includes('banana')) {
    return '🍌'; // Banana
  }
  if (n.includes('apple')) {
    return '🍎'; // Apple
  }
  if (n.includes('milk') || c === 'dairy') {
    return '🥛'; // Milk
  }
  if (n.includes('bread') || c === 'bakery') {
    return '🍞'; // Bread
  }
  if (n.includes('chip') || n.includes('lays') || c === 'snacks') {
    return '🍿'; // Chips
  }
  if (c === 'fruits') {
    return '🍎';
  }
  if (c === 'vegetables') {
    return '🥦';
  }

  // General Category Mappings
  const CATEGORY_EMOJI_MAP = {
    fruits: '🍎', vegetables: '🥦', dairy: '🥛', bakery: '🍞',
    meat: '🥩', seafood: '🐟', beverages: '🧃', snacks: '🍿',
    frozen: '❄️', grains: '🌾', spices: '🌶️', oils: '🫙',
    sweets: '🍬', personal: '🧴', cleaning: '🧹',
    tablets: '💊', syrups: '🧴', vitamins: '🌿', first_aid: '🩹', personal_care: '🧼',
    mobile: '📱', laptop: '💻', accessories: '🎧', smart_devices: '⌚'
  };

  return CATEGORY_EMOJI_MAP[c] || '🛒';
};

export const getProductBg = (category = '', storeType = '') => {
  const c = category.toLowerCase().trim();
  const st = (storeType || '').toLowerCase().trim();

  const CATEGORY_BG_MAP = {
    fruits: '#fff7ed', vegetables: '#f0fdf4', dairy: '#eff6ff',
    bakery: '#fefce8', meat: '#fef2f2', seafood: '#ecfeff',
    beverages: '#f5f3ff', snacks: '#fdf4ff', frozen: '#f0f9ff',
    grains: '#fafaf5', spices: '#fff7ed', oils: '#fefce8',
    sweets: '#fdf2f8', personal: '#f0fdfa', cleaning: '#f7fee7',
    tablets: '#fdf4ff', syrups: '#f0f9ff', vitamins: '#f0fdf4', first_aid: '#fef2f2', personal_care: '#ecfeff',
    mobile: '#eff6ff', laptop: '#f1f5f9', accessories: '#f5f3ff', smart_devices: '#fffbeb',
  };

  if (CATEGORY_BG_MAP[c]) {
    return CATEGORY_BG_MAP[c];
  }

  if (st === 'pharmacy' || st === 'medicine') {
    return '#fdf4ff'; // light magenta
  }
  if (st === 'electronics') {
    return '#eff6ff'; // light blue
  }

  return '#f8fafc';
};
