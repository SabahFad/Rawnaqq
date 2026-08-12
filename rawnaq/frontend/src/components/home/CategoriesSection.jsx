import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCategories } from '../../api/categoryApi';
import SectionHeader from '../common/SectionHeader';
import Spinner from '../common/Spinner';

const API_URL =
  import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';

const categoryIcons = ['💄', '🧴', '💅', '💋', '👁️', '🌸', '✨', '🧖'];

const getCategoryImage = (img) => {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  return `${API_URL}${img}`;
};

const CategoryCard = ({ category, index }) => {
  const [imgError, setImgError] = useState(false);
  const imgUrl = getCategoryImage(category.image);
  const icon = categoryIcons[index % categoryIcons.length];

  return (
    <Link to={`/products?category=${category._id}`} style={{ textDecoration: 'none' }}>
      <div style={{ textAlign: 'center' }}>
        <div
          style={{
            aspectRatio: '1',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            background: 'var(--gradient-soft)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'var(--shadow-sm)',
            transition: 'transform 0.25s, box-shadow 0.25s',
            marginBottom: '12px',
            border: '1px solid var(--border-light)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.boxShadow = 'var(--shadow-md)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
          }}
        >
          {imgUrl && !imgError ? (
            <img
              src={imgUrl}
              alt={category.name}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={() => setImgError(true)}
            />
          ) : (
            <span style={{ fontSize: '46px' }}>{icon}</span>
          )}
        </div>
        <h3
          style={{
            fontSize: '15px',
            fontWeight: 700,
            color: 'var(--text-primary)',
            margin: 0,
          }}
        >
          {category.name}
        </h3>
      </div>
    </Link>
  );
};

const CategoriesSection = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch {
        setError('تعذّر تحميل الأقسام');
      } finally {
        setLoading(false);
      }
    };
    fetchCats();
  }, []);

  return (
    <section style={{ padding: '56px 0' }}>
      <div className="container">
        <SectionHeader
          title="أقسام المتجر"
          subtitle="تسوّقي بسهولة"
          linkTo="/products"
          linkText="كل المنتجات"
        />

        {loading && <Spinner text="جاري تحميل الأقسام..." />}

        {error && (
          <div
            style={{
              textAlign: 'center',
              padding: '40px',
              color: 'var(--error)',
              background: '#fff5f5',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>
              ⚠️
            </span>
            {error}
          </div>
        )}

        {!loading && !error && categories.length === 0 && (
          <div
            style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}
          >
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }}>
              📂
            </span>
            <p style={{ fontSize: '16px' }}>لا توجد أقسام حالياً</p>
          </div>
        )}

        {!loading && !error && categories.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
              gap: '24px',
            }}
          >
            {categories
              .filter((cat) => cat?.name)
              .map((cat, idx) => (
                <CategoryCard key={cat._id} category={cat} index={idx} />
              ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoriesSection;