import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/api';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import CategorySelector from '../components/CategorySelector';
import { getCategoriesForStoreType } from '../utils/storeConfig';

const QRScanner = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scanMode, setScanMode] = useState('scanner'); // 'scanner' or 'form'
  const [scannedData, setScannedData] = useState(null);
  const [scanner, setScanner] = useState(null);
  const [loading, setLoading] = useState(false);
  const [existingProduct, setExistingProduct] = useState(null);
  
  const [formData, setFormData] = useState({
    product_id: '',
    name: '',
    category: '',
    brand: '',
    quantity: '',
    cost_price: '',
    retail_price: '',
    expiry_date: '',
    low_stock_threshold: '',
    suggested_price: '',
    store_type: user?.store_type || 'Grocery',
  });

  const scannerRef = useRef(null);

  useEffect(() => {
    if (scanMode === 'scanner' && !scanner) {
      initializeScanner();
    }
    return () => {
      if (scanner) {
        scanner.clear().catch(err => console.log('Scanner cleanup:', err));
      }
    };
  }, [scanMode, scanner]);

  const initializeScanner = async () => {
    try {
      const html5Scanner = new Html5QrcodeScanner(
        'qr-scanner-container',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          rememberLastUsedCamera: true,
        },
        true
      );

      html5Scanner.render(
        (decodedText) => {
          handleScan(decodedText, html5Scanner);
        },
        (error) => {
          console.log('QR scan error:', error);
        }
      );
      setScanner(html5Scanner);
    } catch (err) {
      console.error('Scanner initialization error:', err);
      toast.error('Camera access denied or not available');
    }
  };

  const handleScan = async (data, currentScanner) => {
    setScannedData(data);
    
    // Stop camera completely and release resources
    if (currentScanner) {
      currentScanner.clear().catch(err => console.log('Scanner clear error:', err));
      setScanner(null);
    } else if (scanner) {
      scanner.clear().catch(err => console.log('Scanner clear error:', err));
      setScanner(null);
    }
    
    setLoading(true);
    toast.success('Successfully scanned!');
    
    try {
      const parsed = JSON.parse(data);
      setFormData(prev => ({
        ...prev,
        product_id: parsed.id || data,
        name: parsed.name || '',
        brand: parsed.brand || '',
        category: parsed.category || prev.category,
        suggested_price: parsed.price || parsed.retail_price || '',
        quantity: '', // Do NOT auto-fill
        cost_price: '', // Do NOT auto-fill
        retail_price: '', // Do NOT auto-fill
      }));
      setLoading(false);
      setScanMode('form');
    } catch (e) {
      // Barcode / Simple string
      try {
        const res = await productService.getAll();
        const existing = res.data.find(p => p.product_id === data || p.qr_code === data);
        
        if (existing) {
           setExistingProduct(existing);
           setFormData(prev => ({
             ...prev,
             product_id: data,
             name: existing.name,
             brand: existing.brand || '',
             category: existing.category,
             quantity: '', // Do NOT auto-fill
             cost_price: '', // Do NOT auto-fill
             retail_price: '', // Do NOT auto-fill
             suggested_price: existing.retail_price || '',
           }));
           toast.success('Product found in local database!');
           setLoading(false);
           setScanMode('form');
        } else {
           // External API search
           toast.info('Searching barcode globally...');
           try {
             const offRes = await fetch(`https://world.openfoodfacts.org/api/v0/product/${data}.json`);
             const offData = await offRes.json();
             
             if (offData.status === 1) {
               const p = offData.product;
               setFormData(prev => ({
                 ...prev,
                 product_id: data,
                 name: p.product_name || p.generic_name || '',
                 brand: p.brands || '',
                 category: p.categories ? p.categories.split(',')[0] : prev.category,
                 suggested_price: '',
                 quantity: '',
                 cost_price: '',
                 retail_price: '',
               }));
               setExistingProduct(null);
               toast.success('Product details fetched automatically!');
             } else {
               setFormData(prev => ({ ...prev, product_id: data, quantity: '', cost_price: '', retail_price: '' }));
               setExistingProduct(null);
               toast.error('No product data found. Please enter details manually.', { autoClose: 4000 });
             }
           } catch (apiErr) {
             setFormData(prev => ({ ...prev, product_id: data, quantity: '', cost_price: '', retail_price: '' }));
             setExistingProduct(null);
             toast.error('No product data found. Please enter details manually.', { autoClose: 4000 });
           }
           setLoading(false);
           setScanMode('form');
        }
      } catch (err) {
         setFormData(prev => ({ ...prev, product_id: data, quantity: '', cost_price: '', retail_price: '' }));
         setExistingProduct(null);
         toast.error('No product data found. Please enter details manually.');
         setLoading(false);
         setScanMode('form');
      }
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.quantity || !formData.cost_price || !formData.retail_price) {
      toast.error('Please fill all required fields');
      return;
    }
    
    if (parseInt(formData.quantity) <= 0) {
      toast.error('Quantity must be greater than 0');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        quantity: parseInt(formData.quantity),
        cost_price: parseFloat(formData.cost_price),
        retail_price: parseFloat(formData.retail_price),
        low_stock_threshold: formData.low_stock_threshold ? parseInt(formData.low_stock_threshold) : 5,
        store_type: user?.store_type || 'Grocery',
      };

      if (existingProduct) {
         await productService.update(existingProduct._id || existingProduct.id, {
            ...existingProduct,
            ...payload,
            quantity: existingProduct.quantity + payload.quantity,
         });
         toast.success(`🎉 Restocked! Added ${payload.quantity} units to ${formData.name}`);
      } else {
         // Final check for name duplicates before creation
         const allProds = await productService.getAll();
         const nameDuplicate = allProds.data.find(p => p.name.toLowerCase().trim() === formData.name.toLowerCase().trim());
         
         if (nameDuplicate) {
            await productService.update(nameDuplicate._id || nameDuplicate.id, {
               ...nameDuplicate,
               ...payload,
               quantity: nameDuplicate.quantity + payload.quantity,
            });
            toast.success(`🎉 Restocked existing product! Added ${payload.quantity} units to ${formData.name}`);
         } else {
            await productService.create(payload);
            toast.success(`Product "${formData.name}" added successfully!`);
         }
      }
      
      // Reset form
      setFormData({
        product_id: '',
        name: '',
        brand: '',
        category: '',
        quantity: '',
        cost_price: '',
        retail_price: '',
        suggested_price: '',
        expiry_date: '',
        low_stock_threshold: '',
        store_type: user?.store_type || 'Grocery',
      });
      setScannedData(null);
      setExistingProduct(null);
      setScanMode('scanner');
    } catch (error) {
      toast.error(error?.response?.data?.detail || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      product_id: '',
      name: '',
      brand: '',
      category: '',
      quantity: '',
      cost_price: '',
      retail_price: '',
      suggested_price: '',
      expiry_date: '',
      low_stock_threshold: '',
      store_type: user?.store_type || 'Grocery',
    });
    setScannedData(null);
    setExistingProduct(null);
    setScanMode('scanner');
  };

  return (
    <div style={styles.container}>
      <style>{`
        #qr-scanner-container {
          width: 100%;
          display: flex;
          justify-content: center;
          position: relative;
        }
        #qr-scanner-container video {
          width: 100% !important;
          max-width: 400px !important;
          border-radius: 12px;
          border: 4px solid #22c55e;
          animation: pulse-border 2s infinite;
        }
        @keyframes pulse-border {
          0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
          70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
          100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
        }
        @keyframes pulse {
          0% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>

      <div style={styles.header}>
        <h1 style={styles.title}>📷 QR/Barcode Scanner</h1>
        <p style={styles.subtitle}>Scan product QR/barcode and auto-fill product details</p>
      </div>

      {scanMode === 'scanner' ? (
        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h2 style={styles.cardTitle}>Scan QR Code or Barcode</h2>
              <p style={styles.cardSubtitle}>Point your camera at the QR code or barcode</p>
            </div>
            <button
              onClick={() => {
                if (scanner) scanner.clear().catch(e => console.log(e));
                navigate('/admin/products');
              }}
              style={{ ...styles.btnSecondary, flex: 'none', padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <X size={16} /> Close Scanner
            </button>
          </div>
          
          <div
            id="qr-scanner-container"
            style={{
              marginTop: '24px',
              marginBottom: '12px',
              borderRadius: '12px',
              overflow: 'hidden',
            }}
          />

          {scanner && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: '#22c55e', fontWeight: '600', marginBottom: '16px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', animation: 'pulse 1.5s infinite' }} />
              Scanning...
            </div>
          )}

          {!scanner && (
            <div style={styles.noCamera}>
              <p>⚠️ Camera not accessible</p>
              <p style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '8px' }}>
                Please check browser permissions and try again
              </p>
            </div>
          )}

          <p style={styles.hint}>
            💡 Tip: Position the QR code in the center of the frame and hold still for a moment
          </p>
        </div>
      ) : (
        <div style={styles.card}>
          <div style={styles.formHeader}>
            <h2 style={styles.cardTitle}>Product Details</h2>
            {scannedData && (
              <div style={styles.scannedBadge}>
                Scanned: {scannedData}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Product Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  placeholder="e.g., Fresh Apples"
                  style={styles.input}
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Brand</label>
                <input
                  type="text"
                  name="brand"
                  value={formData.brand}
                  onChange={handleFormChange}
                  placeholder="e.g., Nestle"
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Store Type *</label>
                <select
                  name="store_type"
                  value={formData.store_type}
                  onChange={(e) => {
                    handleFormChange(e);
                    setFormData(prev => ({ ...prev, category: '' }));
                  }}
                  style={styles.input}
                  required
                >
                  <option value="Grocery">Grocery</option>
                  <option value="Medicine">Medicine</option>
                  <option value="Electronics">Electronics</option>
                </select>
              </div>
              
              <div style={styles.formGroup}>
                <CategorySelector
                  storeType={formData.store_type || 'Grocery'}
                  selectedCategory={formData.category}
                  onSelectCategory={(cat) => setFormData(prev => ({ ...prev, category: cat }))}
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Quantity *</label>
                <input
                  type="number"
                  name="quantity"
                  value={formData.quantity}
                  onChange={handleFormChange}
                  placeholder="0"
                  style={styles.input}
                  min="1"
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Buying Price (₹) *</label>
                <input
                  type="number"
                  name="cost_price"
                  value={formData.cost_price}
                  onChange={handleFormChange}
                  placeholder="0.00"
                  style={styles.input}
                  step="0.01"
                  min="0"
                  required
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Selling Price (₹) * 
                  {formData.suggested_price && <span style={{color: '#22c55e', fontSize: '0.8rem', marginLeft: '8px'}}>(Suggested: ₹{formData.suggested_price})</span>}
                </label>
                <input
                  type="number"
                  name="retail_price"
                  value={formData.retail_price}
                  onChange={handleFormChange}
                  placeholder="0.00"
                  style={styles.input}
                  step="0.01"
                  min="0"
                  required
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Expiry Date</label>
                <input
                  type="date"
                  name="expiry_date"
                  value={formData.expiry_date}
                  onChange={handleFormChange}
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.formRow}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Stock Alert Threshold (Optional)</label>
                <input
                  type="number"
                  name="low_stock_threshold"
                  value={formData.low_stock_threshold}
                  onChange={handleFormChange}
                  placeholder="e.g., 5"
                  style={styles.input}
                  min="0"
                />
              </div>
            </div>

            <div style={styles.formActions}>
              <button
                type="button"
                onClick={handleReset}
                style={styles.btnSecondary}
                disabled={loading}
              >
                <RotateCcw size={18} /> Scan Again
              </button>
              <button
                type="submit"
                style={styles.btnPrimary}
                disabled={loading}
              >
                {loading ? '⏳ Saving...' : existingProduct ? '✓ Restock Product' : '✓ Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '24px',
  },
  header: {
    marginBottom: '32px',
    textAlign: 'center',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '800',
    color: '#0f172a',
    margin: '0 0 8px 0',
  },
  subtitle: {
    fontSize: '0.95rem',
    color: '#64748b',
    margin: '0',
  },
  card: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    padding: '28px',
    boxShadow: '0 1px 3px rgba(0,0,0,.08)',
  },
  cardTitle: {
    fontSize: '1.3rem',
    fontWeight: '700',
    color: '#0f172a',
    margin: '0 0 6px 0',
  },
  cardSubtitle: {
    fontSize: '0.85rem',
    color: '#64748b',
    margin: '0',
  },
  formHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    gap: '16px',
  },
  scannedBadge: {
    padding: '8px 14px',
    background: '#f0fdf4',
    border: '1px solid #22c55e',
    borderRadius: '8px',
    fontSize: '0.8rem',
    color: '#16a34a',
    fontWeight: '600',
    wordBreak: 'break-all',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: '6px',
  },
  input: {
    padding: '10px 12px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '0.9rem',
    fontFamily: 'Inter, sans-serif',
    transition: 'all 0.2s',
    boxSizing: 'border-box',
  },
  formActions: {
    display: 'flex',
    gap: '12px',
    marginTop: '24px',
  },
  btnPrimary: {
    flex: 1,
    padding: '12px 20px',
    background: '#22c55e',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  btnSecondary: {
    flex: 1,
    padding: '12px 20px',
    background: '#f3f4f6',
    color: '#0f172a',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
  },
  noCamera: {
    padding: '32px 24px',
    background: '#fee2e2',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    textAlign: 'center',
    color: '#dc2626',
    fontWeight: '600',
  },
  hint: {
    marginTop: '16px',
    padding: '12px 16px',
    background: '#fef3c7',
    border: '1px solid #fde047',
    borderRadius: '8px',
    fontSize: '0.85rem',
    color: '#92400e',
    margin: '0',
  },
};

export default QRScanner;
