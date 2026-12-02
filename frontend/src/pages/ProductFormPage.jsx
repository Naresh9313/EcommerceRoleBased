import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { UploadCloud, Save, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = [
  'Electronics',
  'Fashion',
  'Accessories',
  'Home & Living',
  'Books',
  'Sports',
  'Beauty',
  'Other',
];

const ProductFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    description: '',
    price: '',
    originalPrice: '',
    category: 'Electronics',
    stock: '10',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const loadProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        const p = data.product;
        setFormData({
          name: p.name,
          brand: p.brand || '',
          description: p.description,
          price: String(p.price),
          originalPrice: p.originalPrice ? String(p.originalPrice) : '',
          category: p.category,
          stock: String(p.stock),
        });
        setPreviewUrl(p.image);
      } catch (error) {
        toast.error('Unable to load product for editing.');
        navigate('/seller/dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id, isEdit, navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!isEdit && !imageFile) {
      toast.error('Please select a product image to upload to Cloudinary.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('name', formData.name);
      if (formData.brand) payload.append('brand', formData.brand);
      payload.append('description', formData.description);
      payload.append('price', formData.price);
      if (formData.originalPrice) {
        payload.append('originalPrice', formData.originalPrice);
      }
      payload.append('category', formData.category);
      payload.append('stock', formData.stock);
      if (imageFile) {
        payload.append('image', imageFile);
      }

      if (isEdit) {
        await api.put(`/products/${id}`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product updated successfully!');
      } else {
        await api.post('/products', payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        toast.success('Product published to NareshPrajapati!');
      }

      navigate('/seller/dashboard');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to save product.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading product..." />;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <Link
        to="/seller/dashboard"
        className="btn btn-secondary btn-sm"
        style={{ marginBottom: 16 }}
      >
        <ArrowLeft size={16} />
        Back to Seller Hub
      </Link>

      <div className="card" style={{ padding: 28 }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 6 }}>
          {isEdit ? 'Edit Product' : 'List New Product on NareshPrajapati'}
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20, fontSize: '0.9rem' }}>
          Images are streamed directly to Cloudinary and only the secure URL is
          saved in MongoDB.
        </p>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Product Title</label>
              <input
                type="text"
                className="form-input"
                required
                placeholder="e.g. Wireless Noise-Cancelling Headphones"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Brand Name (Optional)</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. AudioNova"
                value={formData.brand}
                onChange={(e) =>
                  setFormData({ ...formData, brand: e.target.value })
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              rows={4}
              className="form-textarea"
              required
              placeholder="Describe features, specifications, and materials..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr 1fr',
              gap: 12,
            }}
          >
            <div className="form-group">
              <label className="form-label">Selling Price (₹)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="form-input"
                required
                value={formData.price}
                onChange={(e) =>
                  setFormData({ ...formData, price: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">MRP (Optional)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                className="form-input"
                placeholder="Auto"
                value={formData.originalPrice}
                onChange={(e) =>
                  setFormData({ ...formData, originalPrice: e.target.value })
                }
              />
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Stock</label>
              <input
                type="number"
                min="0"
                className="form-input"
                required
                value={formData.stock}
                onChange={(e) =>
                  setFormData({ ...formData, stock: e.target.value })
                }
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              Product Image {isEdit ? '(Leave empty to keep current image)' : '*'}
            </label>
            <label
              style={{
                border: '2px dashed var(--border)',
                borderRadius: 10,
                padding: 20,
                textAlign: 'center',
                cursor: 'pointer',
                background: 'var(--surface-alt)',
              }}
            >
              <UploadCloud
                size={28}
                color="#2563eb"
                style={{ margin: '0 auto 8px' }}
              />
              <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {imageFile
                  ? imageFile.name
                  : 'Click to choose an image file (JPG, PNG, WEBP)'}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>

            {previewUrl && (
              <img
                src={previewUrl}
                alt="Preview"
                style={{
                  marginTop: 12,
                  maxHeight: 220,
                  width: '100%',
                  objectFit: 'contain',
                  borderRadius: 8,
                  background: '#f8fafc',
                }}
              />
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            <Save size={17} />
            {submitting
              ? 'Uploading & Saving...'
              : isEdit
                ? 'Save Changes'
                : 'Publish Product'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProductFormPage;
