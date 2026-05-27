import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  AlertCircle,
  X,
  Package,
  QrCode,
  Download,
  Copy,
  Tag
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { productService } from '../services/api';

// ── Store-type aware category system ─────────────────────────────────────
const STORE_TYPES = [
  { value: 'grocery',     label: '🛒 Grocery' },
  { value: 'pharmacy',    label: '💊 Pharmacy / Medicine' },
  { value: 'electronics', label: '📱 Electronics' },
];

const STORE_CATEGORIES = {
  grocery: [
    { value: 'fruits',     label: '🍎 Fruits' },
    { value: 'vegetables', label: '🥦 Vegetables' },
    { value: 'dairy',      label: '🥛 Dairy' },
    { value: 'bakery',     label: '🍞 Bakery' },
    { value: 'snacks',     label: '🍿 Snacks' },
    { value: 'beverages',  label: '🧃 Beverages' },
    { value: 'grains',     label: '🌾 Grains & Spices' },
    { value: 'other',      label: '🛋️ Other' },
  ],
  pharmacy: [
    { value: 'tablets',      label: '💊 Tablets' },
    { value: 'syrups',       label: '🧴 Syrups' },
    { value: 'vitamins',     label: '🌿 Vitamins & Supplements' },
    { value: 'first_aid',    label: '🩹 First Aid' },
    { value: 'personal_care',label: '🧼 Personal Care' },
    { value: 'other',        label: '🛋️ Other' },
  ],
  electronics: [
    { value: 'mobile',        label: '📱 Mobile' },
    { value: 'laptop',        label: '💻 Laptop' },
    { value: 'accessories',   label: '🎧 Accessories' },
    { value: 'smart_devices', label: '⌚ Smart Devices' },
    { value: 'other',         label: '🛋️ Other' },
  ],
};

// Flat list for display/filter (all categories across all types)
const CATEGORIES = Object.values(STORE_CATEGORIES).flat();

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Store type selector
  const [storeType, setStoreType] = useState('grocery');
  
  // Dynamic categories based on store type
  const activeCategories = STORE_CATEGORIES[storeType] || STORE_CATEGORIES.grocery;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: '',
    quantity: '',
    cost_price: '',
    retail_price: '',
    expiry_date: ''
  });

  const [formLoading, setFormLoading] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedQrProduct, setSelectedQrProduct] = useState(null);
  const [duplicateProduct, setDuplicateProduct] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const normalizeProduct = (p) => {
    const store = (p.store_type || 'grocery').toLowerCase().trim();
    let cat = (p.category || 'other').toLowerCase().trim();

    const validCats = {
      grocery: ['fruits', 'vegetables', 'dairy', 'bakery', 'snacks', 'other'],
      pharmacy: ['tablets', 'syrups', 'vitamins', 'first_aid', 'personal_care', 'other'],
      electronics: ['mobile', 'laptop', 'accessories', 'smart_devices', 'other']
    };

    if (!validCats[store]?.includes(cat)) {
      const name = (p.name || '').toLowerCase();
      if (store === 'pharmacy') {
        if (name.includes('syrup') || name.includes('liquid')) cat = 'syrups';
        else if (name.includes('vitamin') || name.includes('supplement')) cat = 'vitamins';
        else if (name.includes('aid') || name.includes('band') || name.includes('kit')) cat = 'first_aid';
        else if (name.includes('soap') || name.includes('cream') || name.includes('shampoo')) cat = 'personal_care';
        else cat = 'tablets';
      } else if (store === 'electronics') {
        if (name.includes('laptop') || name.includes('computer')) cat = 'laptop';
        else if (name.includes('watch') || name.includes('smart')) cat = 'smart_devices';
        else if (name.includes('headphone') || name.includes('ear') || name.includes('usb')) cat = 'accessories';
        else cat = 'mobile';
      } else {
        if (name.includes('veg') || name.includes('tomato') || name.includes('onion')) cat = 'vegetables';
        else if (name.includes('milk') || name.includes('cheese') || name.includes('butter')) cat = 'dairy';
        else if (name.includes('bread') || name.includes('cake') || name.includes('cookie')) cat = 'bakery';
        else if (name.includes('chip') || name.includes('popcorn') || name.includes('snack')) cat = 'snacks';
        else cat = 'fruits';
      }
    }

    return {
      ...p,
      _id: p._id || p.id || p?.id,
      id: p.id || p._id,
      store_type: store,
      category: cat
    };
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await productService.getAll();
      const normalizedProducts = (res.data || []).map(normalizeProduct);
      setProducts(normalizedProducts);
      console.log('Products loaded:', normalizedProducts);
    } catch (error) {
      console.error('Error loading products:', error);
      setError(error.response?.data?.detail || error.message || 'Failed to load products');
      toast.error('Failed to load products: ' + (error.response?.data?.detail || error.message));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (product = null) => {
    if (product) {
      setIsEditMode(true);
      setCurrentId(product._id);
      // Normalize stored category to match our dropdown values
      const storedCat = (product.category || '').toLowerCase().trim();
      const matchedCat = CATEGORIES.find(c => c.value === storedCat)?.value || storedCat;
      setFormData({
        name: product.name,
        brand: product.brand || '',
        category: matchedCat,
        quantity: product.quantity,
        cost_price: product.cost_price,
        retail_price: product.retail_price,
        expiry_date: (product.expiry_date || '').split('T')[0]
      });
    } else {
      setIsEditMode(false);
      setCurrentId(null);
      setFormData({
        name: '',
        brand: '',
        category: STORE_CATEGORIES[storeType]?.[0]?.value || 'fruits',
        quantity: '',
        cost_price: '',
        retail_price: '',
        expiry_date: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleFormChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'number' ? Number(value) : value 
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      // Always save category as lowercase so user-side filters match
      const payload = {
        ...formData,
        store_type: storeType,
        category: (formData.category || 'other').toLowerCase().trim(),
      };
      if (isEditMode) {
        await productService.update(currentId, payload);
        
        // Check if this was a restock action
        const oldProduct = products.find(p => p._id === currentId || p.id === currentId);
        if (oldProduct && oldProduct.quantity === 0 && payload.quantity > 0) {
          toast.success(`🎉 ${payload.name} has been Restocked successfully!`);
        } else {
          toast.success('Product updated successfully!');
        }
      } else {
        // Duplicate Check
        const existing = products.find(p => 
          p.name.toLowerCase().trim() === payload.name.toLowerCase().trim() || 
          (payload.product_id && p.product_id === payload.product_id)
        );
        
        if (existing) {
          setDuplicateProduct(existing);
          setFormLoading(false);
          return;
        }

        await productService.create(payload);
        toast.success('Product added successfully!');
      }
      fetchProducts();
      handleCloseModal();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.detail || 'An error occurred while saving the product.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) {
      toast.error('Product ID missing. Cannot delete product.');
      return;
    }

    const productId = id.toString();
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.delete(productId);
        setProducts((prev) => prev.filter((product) => (product._id || product.id) !== productId));
        toast.success('Product deleted successfully');
        fetchProducts();
      } catch (error) {
        console.error(error);
        toast.error(error.response?.data?.detail || 'Failed to delete product');
      }
    }
  };

  const openQrModal = (product) => {
    setSelectedQrProduct(product);
    setQrModalOpen(true);
  };

  const closeQrModal = () => {
    setQrModalOpen(false);
    setSelectedQrProduct(null);
  };

  const getQRValue = (product) => {
    if (!product) return '';
    return JSON.stringify({
      name: product.name,
      price: product.retail_price,
      quantity: product.quantity,
      id: product._id
    });
  };

  const copyQrCode = async () => {
    if (!selectedQrProduct) return;

    try {
      await navigator.clipboard.writeText(getQRValue(selectedQrProduct));
      toast.success('QR code data copied to clipboard');
    } catch (err) {
      toast.error('Failed to copy QR code data');
    }
  };

  const downloadQR = () => {
    const canvas = document.getElementById('product-qr-code');
    if (canvas) {
      const pngUrl = canvas
        .toDataURL('image/png')
        .replace('image/png', 'image/octet-stream');
      let downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `${selectedQrProduct.name.replace(/\s+/g, '_')}_QR.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      toast.success('QR Code downloaded successfully!');
    } else {
      toast.error('Failed to download QR Code');
    }
  };

  // Initial formData default category
  useEffect(() => {
    if (!formData.category) {
      setFormData(prev => ({ ...prev, category: STORE_CATEGORIES[storeType]?.[0]?.value || 'fruits' }));
    }
  }, []);

  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  
  useEffect(() => {
    const query = searchParams.get('search');
    if (query !== null && query !== searchTerm) {
      setSearchTerm(query);
    }
  }, [searchParams]);

  // Extract unique categories for the filter dropdown (normalised to lowercase)
  const uniqueCategories = [...new Set(
    products.map(p => (p.category || '').toLowerCase().trim()).filter(Boolean)
  )].sort();

  const highlightText = (text, query) => {
    if (!query || !text) return text;
    const parts = String(text).split(new RegExp(`(${query})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <span key={i} className="bg-yellow-200 dark:bg-yellow-900/50 text-yellow-900 dark:text-yellow-100 rounded px-0.5">{part}</span>
        : part
    );
  };

  const filteredProducts = products.filter(p => {
    const searchLower = searchTerm.toLowerCase().trim();
    const matchesSearch = searchLower === '' || (
      (p.name && p.name.toLowerCase().includes(searchLower)) ||
      (p.brand && p.brand.toLowerCase().includes(searchLower)) ||
      (p.category && p.category.toLowerCase().includes(searchLower)) ||
      (p.cost_price && p.cost_price.toString().includes(searchLower)) ||
      (p.retail_price && p.retail_price.toString().includes(searchLower)) ||
      (p.quantity && p.quantity.toString().includes(searchLower)) ||
      (p.status && p.status.toLowerCase().includes(searchLower))
    );
    // Case-insensitive category match
    const matchesCategory = categoryFilter === '' ||
      (p.category || '').toLowerCase().trim() === categoryFilter.toLowerCase().trim();
    return matchesSearch && matchesCategory;
  });

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
  };

  const handleClearSearch = () => {
    setSearchTerm('');
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-transparent pb-6 mt-2 gap-4">
        <div>
          <div className="flex items-center gap-3">
             <div className="bg-primary-100 dark:bg-primary-900/30 p-2.5 rounded-xl shadow-inner border border-primary-200 dark:border-primary-800">
               <Package className="w-6 h-6 text-primary-600 dark:text-primary-400" />
             </div>
             <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                Products Management
             </h1>
          </div>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 font-medium">
             Manage products across Grocery, Pharmacy & Electronics stores in Inventra.
          </p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-primary flex items-center whitespace-nowrap shadow-lg shadow-primary-500/20">
          <Plus className="w-5 h-5 mr-2" strokeWidth={2.5} />
          Add Product
        </button>
      </div>

      {/* Store Type Selector */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mr-1">Store Type:</span>
        {STORE_TYPES.map(type => (
          <button
            key={type.value}
            onClick={() => {
              setStoreType(type.value);
              setFormData(prev => ({ ...prev, category: STORE_CATEGORIES[type.value][0].value }));
            }}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all duration-200 ${
              storeType === type.value
                ? 'bg-green-600 text-white border-green-600 shadow-sm'
                : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-300 border-gray-200 dark:border-dark-border hover:border-green-400 hover:text-green-700'
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="glass-card flex flex-col min-h-[500px]">
        {/* Search Bar */}
        <div className="p-4 border-b border-gray-100 dark:border-dark-border flex flex-col gap-3">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[250px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                 <Search className="h-5 w-5" />
              </div>
              <input
                id="searchProducts"
                type="text"
                className="w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                placeholder="Search by name, brand, category, status..."
                value={searchTerm}
                onChange={handleSearchChange}
                autoFocus={false}
              />
              {searchTerm && (
                <button
                  onClick={handleClearSearch}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                  title="Clear search"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            
            {/* Category Filter */}
            <div className="relative min-w-[180px]">
              <select
                id="filterCategory"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full py-2 pl-3 pr-8 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all appearance-none cursor-pointer"
              >
                <option value="">All Categories</option>
                {uniqueCategories.map(cat => (
                  <option key={cat} value={cat}>
                    {CATEGORIES.find(c => c.value === cat)?.label || cat}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
              </div>
            </div>

            {(searchTerm || categoryFilter) && (
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-lg whitespace-nowrap">
                Found: <span className="font-bold text-primary-600 dark:text-primary-400">{filteredProducts.length}</span> / {products.length}
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div id="productsTableContainer" className="flex-1 overflow-x-auto">
          {error && (
            <div className="flex h-64 items-center justify-center p-4">
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 max-w-md">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-red-800 dark:text-red-300 mb-1">Error Loading Products</h3>
                    <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
                    <button 
                      onClick={fetchProducts}
                      className="mt-3 px-3 py-1.5 bg-red-600 text-white rounded text-sm hover:bg-red-700 transition-colors"
                    >
                      Retry
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {!error && loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col h-64 items-center justify-center text-gray-500 dark:text-gray-400">
              <AlertCircle className="w-12 h-12 mb-2 text-gray-400" />
              <p className="font-semibold mb-1">
                {searchTerm ? 'No matching products found' : 'No products available'}
              </p>
              {searchTerm && (
                <p className="text-sm text-gray-400">
                  Try searching with different keywords
                </p>
              )}
              {!searchTerm && products.length === 0 && (
                <p className="text-sm text-gray-400">
                  Click "Add Product" to create your first product
                </p>
              )}
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-800/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product Name</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price (Cost / Retail)</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">StockQty</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredProducts.map((product) => (
                  <tr key={product._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      <div>{highlightText(product.name, searchTerm)}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-normal">
                        Brand: <span className="font-medium text-gray-700 dark:text-gray-300">{highlightText(product.brand || 'N/A', searchTerm)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-xs font-medium border border-gray-200 dark:border-gray-700">
                        {highlightText(product.category, searchTerm)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                       <span className="text-gray-400">₹{product.cost_price}</span> / <span className="font-medium text-green-600 dark:text-green-400">₹{product.retail_price}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <span className={product.quantity <= 10 ? 'text-red-500' : 'text-gray-900 dark:text-white'}>
                         {product.quantity} units
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {product.status === 'ACTIVE' && <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400 border border-green-200 dark:border-green-800">Active</span>}
                      {product.status === 'NEAR_EXPIRY' && <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800">Near Expiry</span>}
                      {product.status === 'EXPIRED' && <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400 border border-red-200 dark:border-red-800">Expired</span>}
                      {product.status === 'OUT_OF_STOCK' && <span className="px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800 dark:bg-gray-500/20 dark:text-gray-400 border border-gray-200 dark:border-gray-700">Out of Stock</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          type="button"
                          onClick={() => openQrModal(product)}
                          className="p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 rounded-md transition-colors"
                          title="View QR Code"
                        >
                          <QrCode className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleOpenModal(product)} 
                          className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-500/20 rounded-md transition-colors"
                          title="Edit Product"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleDelete(product._id || product.id)} 
                          className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-500/20 rounded-md transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-dark-card w-full max-w-lg rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-dark-border">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {isEditMode ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button 
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <form id="product-form" onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Name</label>
                  <input 
                    name="name"
                    required
                    type="text" 
                    value={formData.name}
                    onChange={handleFormChange}
                    className="input-field" 
                    placeholder="e.g. Milk 1L"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Brand Name</label>
                  <input 
                    name="brand"
                    required
                    type="text" 
                    value={formData.brand}
                    onChange={handleFormChange}
                    className="input-field" 
                    placeholder="e.g. Nestle, Apple"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 flex items-center gap-1">
                    <Tag className="w-3.5 h-3.5" /> Category
                  </label>
                  <select
                    name="category"
                    required
                    value={formData.category}
                    onChange={handleFormChange}
                    className="input-field"
                  >
                    <option value="" disabled>-- Select a category --</option>
                    {activeCategories.map(c => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-gray-400">Choose the category that best matches the product (Apple → Fruits, Milk → Dairy)</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cost Price (₹)</label>
                    <input 
                      name="cost_price"
                      required
                      type="number" 
                      step="0.01"
                      min="0"
                      value={formData.cost_price}
                      onChange={handleFormChange}
                      className="input-field" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Retail Price (₹)</label>
                    <input 
                      name="retail_price"
                      required
                      type="number" 
                      step="0.01"
                      min="0"
                      value={formData.retail_price}
                      onChange={handleFormChange}
                      className="input-field" 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quantity</label>
                    <input 
                      name="quantity"
                      required
                      type="number" 
                      min="0"
                      value={formData.quantity}
                      onChange={handleFormChange}
                      className="input-field" 
                    />
                  </div>
                  {storeType !== 'electronics' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Expiry Date</label>
                      <input 
                        name="expiry_date"
                        required={storeType !== 'electronics'}
                        type="date" 
                        value={formData.expiry_date}
                        onChange={handleFormChange}
                        className="input-field" 
                      />
                    </div>
                  )}
                </div>
              </form>
            </div>
            
            <div className="p-6 border-t border-gray-100 dark:border-dark-border flex justify-end gap-3 bg-gray-50/50 dark:bg-dark-bg/10 rounded-b-2xl">
              <button 
                type="button" 
                onClick={handleCloseModal}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="product-form"
                disabled={formLoading}
                className="btn-primary flex items-center min-w-[120px] justify-center"
              >
                {formLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  isEditMode ? 'Save Changes' : 'Create Product'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Duplicate Product Modal */}
      {duplicateProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Product Already Exists!</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
                A product named <strong className="text-gray-800 dark:text-gray-200">{duplicateProduct.name}</strong> is already in your inventory.
                Current Stock: <strong className="text-gray-800 dark:text-gray-200">{duplicateProduct.quantity}</strong> units.
              </p>
              
              <div className="flex flex-col gap-3">
                <button 
                  onClick={async () => {
                    try {
                      setFormLoading(true);
                      await productService.update(duplicateProduct._id || duplicateProduct.id, {
                        ...duplicateProduct,
                        quantity: duplicateProduct.quantity + Number(formData.quantity || 0)
                      });
                      toast.success(`🎉 Restocked! Added ${formData.quantity} units to ${duplicateProduct.name}`);
                      setDuplicateProduct(null);
                      handleCloseModal();
                      fetchProducts();
                    } catch (err) {
                      toast.error('Failed to restock');
                    } finally {
                      setFormLoading(false);
                    }
                  }}
                  className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl transition-colors flex items-center justify-center"
                >
                  <Plus className="w-4 h-4 mr-2" /> Restock Existing Product
                </button>
                <button 
                  onClick={() => {
                    handleCloseModal();
                    setDuplicateProduct(null);
                    handleOpenModal(duplicateProduct);
                  }}
                  className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 dark:text-blue-400 font-semibold rounded-xl transition-colors"
                >
                  Edit Existing Product
                </button>
                <button 
                  onClick={() => setDuplicateProduct(null)}
                  className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300 font-semibold rounded-xl transition-colors mt-2"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {qrModalOpen && selectedQrProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-8">
          <div className="bg-white dark:bg-dark-card w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-dark-border">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selectedQrProduct.name}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Scan code to view product info.</p>
              </div>
              <button onClick={closeQrModal} className="text-gray-500 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 grid gap-4">
              <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-950 p-6 flex flex-col items-center gap-4">
                <div className="bg-white p-2 rounded-xl">
                  <QRCodeCanvas 
                    id="product-qr-code"
                    value={getQRValue(selectedQrProduct)} 
                    size={200} 
                    level={"H"}
                    includeMargin={true}
                  />
                </div>
                <div className="text-center w-full max-w-sm">
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Payload Data</p>
                  <div className="bg-gray-100 dark:bg-gray-900 p-3 rounded-xl text-left border border-gray-200 dark:border-gray-800">
                    <pre className="text-xs text-gray-700 dark:text-gray-300 overflow-x-auto whitespace-pre-wrap">
                      {JSON.stringify(JSON.parse(getQRValue(selectedQrProduct)), null, 2)}
                    </pre>
                  </div>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <button onClick={copyQrCode} className="btn-secondary w-full flex items-center justify-center">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Data
                </button>
                <button onClick={downloadQR} className="btn-primary w-full flex items-center justify-center">
                  <Download className="w-4 h-4 mr-2" />
                  Download Image
                </button>
              </div>
              <div className="rounded-3xl border border-gray-200 dark:border-gray-700 bg-slate-50 dark:bg-slate-950 p-4 text-sm text-gray-600 dark:text-gray-300">
                Use this QR code on shelf labels or for quick access to product info.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
