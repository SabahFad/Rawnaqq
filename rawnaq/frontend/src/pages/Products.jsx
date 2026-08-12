import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../api/productApi';
import { getCategories } from '../api/categoryApi';
import ProductGrid from '../components/product/ProductGrid';

/* ─── الثوابت ───────────────────────────────────────────────── */
const SORT_OPTIONS = [
  { value: '',           label: 'الافتراضي'          },
  { value: 'price_asc', label: 'السعر: الأقل أولاً'  },
  { value: 'price_desc',label: 'السعر: الأعلى أولاً' },
  { value: 'rating',    label: 'الأعلى تقييماً'      },
  { value: 'newest',    label: 'الأحدث'              },
];

const ITEMS_PER_PAGE = 12;

/*
 * تحويل قيمة الـ sort من الـ URL إلى الـ params يلي
 * يفهمها الباك (buildProductQuery + getSortOption في productController).
 * الباك بيقبل: sort=price_asc | price_desc | rating | newest
 */
const buildSortParam = (sort) => {
  if (!sort) return {};
  return { sort }; // الباك مباشرة يقبل القيمة
};

/* ─── Sub-components ────────────────────────────────────────── */
const SearchInput = ({ value, onChange }) => (
  <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
    <span
      style={{
        position: 'absolute',
        right: '14px',
        top: '50%',
        transform: 'translateY(-50%)',
        fontSize: '16px',
        color: 'var(--primary)',
        pointerEvents: 'none',
      }}
    >
      🔍
    </span>
    <input
      type="text"
      placeholder="ابحثي عن منتج..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: '100%',
        padding: '11px 42px 11px 16px',
        borderRadius: 'var(--radius-sm)',
        border: '1.5px solid var(--border)',
        fontSize: '14px',
        fontFamily: 'Cairo, sans-serif',
        direction: 'rtl',
        background: '#fff',
        color: 'var(--text-primary)',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        outline: 'none',
      }}
      onFocus={(e) => {
        e.target.style.borderColor = 'var(--primary)';
        e.target.style.boxShadow = '0 0 0 3px rgba(224,69,122,0.12)';
      }}
      onBlur={(e) => {
        e.target.style.borderColor = 'var(--border)';
        e.target.style.boxShadow = 'none';
      }}
    />
    {value && (
      <button
        onClick={() => onChange('')}
        style={{
          position: 'absolute',
          left: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: '18px',
          color: '#bbb',
          lineHeight: 1,
          padding: '2px 4px',
        }}
      >
        ×
      </button>
    )}
  </div>
);

const SortSelect = ({ value, onChange }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value)}
    style={{
      padding: '11px 14px',
      borderRadius: 'var(--radius-sm)',
      border: '1.5px solid var(--border)',
      fontSize: '13px',
      fontFamily: 'Cairo, sans-serif',
      direction: 'rtl',
      background: '#fff',
      color: 'var(--text-primary)',
      cursor: 'pointer',
      minWidth: '170px',
      outline: 'none',
    }}
  >
    {SORT_OPTIONS.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);

const CategoryPill = ({ label, active, onClick, count }) => (
  <button
    onClick={onClick}
    style={{
      padding: '8px 16px',
      borderRadius: '999px',
      border: active ? 'none' : '1.5px solid var(--border)',
      background: active ? 'var(--gradient)' : '#fff',
      color: active ? '#fff' : 'var(--text-secondary)',
      fontSize: '13px',
      fontWeight: active ? 700 : 500,
      fontFamily: 'Cairo, sans-serif',
      cursor: 'pointer',
      transition: 'all 0.2s',
      whiteSpace: 'nowrap',
      boxShadow: active ? 'var(--shadow-md)' : 'none',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
    }}
    onMouseEnter={(e) => {
      if (!active) {
        e.currentTarget.style.borderColor = 'var(--primary)';
        e.currentTarget.style.color = 'var(--primary)';
      }
    }}
    onMouseLeave={(e) => {
      if (!active) {
        e.currentTarget.style.borderColor = 'var(--border)';
        e.currentTarget.style.color = 'var(--text-secondary)';
      }
    }}
  >
    {label}
    {count !== undefined && (
      <span
        style={{
          fontSize: '11px',
          background: active ? 'rgba(255,255,255,0.25)' : 'var(--bg-light)',
          color: active ? '#fff' : 'var(--primary)',
          borderRadius: '999px',
          padding: '1px 7px',
          fontWeight: 700,
        }}
      >
        {count}
      </span>
    )}
  </button>
);

const Pagination = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  const pages = [];
  const range = 2;
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - range && i <= page + range)) {
      pages.push(i);
    }
  }

  const withEllipsis = [];
  let prev = null;
  for (const p of pages) {
    if (prev && p - prev > 1) withEllipsis.push('...');
    withEllipsis.push(p);
    prev = p;
  }

  const btnBase = {
    minWidth: '38px',
    height: '38px',
    borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--border)',
    fontSize: '13px',
    fontFamily: 'Cairo, sans-serif',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#fff',
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: '6px',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: '48px',
        flexWrap: 'wrap',
        direction: 'ltr',
      }}
    >
      <button
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        style={{
          ...btnBase,
          color: page === 1 ? '#ccc' : 'var(--primary)',
          cursor: page === 1 ? 'not-allowed' : 'pointer',
          padding: '0 14px',
          opacity: page === 1 ? 0.5 : 1,
        }}
      >
        ‹ السابق
      </button>

      {withEllipsis.map((p, i) =>
        p === '...' ? (
          <span key={`e${i}`} style={{ color: '#bbb', padding: '0 4px' }}>
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onChange(p)}
            style={{
              ...btnBase,
              background: p === page ? 'var(--gradient)' : '#fff',
              color: p === page ? '#fff' : 'var(--text-secondary)',
              border: p === page ? 'none' : '1.5px solid var(--border)',
              fontWeight: p === page ? 700 : 400,
              boxShadow: p === page ? 'var(--shadow-md)' : 'none',
            }}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onChange(page + 1)}
        disabled={page === totalPages}
        style={{
          ...btnBase,
          color: page === totalPages ? '#ccc' : 'var(--primary)',
          cursor: page === totalPages ? 'not-allowed' : 'pointer',
          padding: '0 14px',
          opacity: page === totalPages ? 0.5 : 1,
        }}
      >
        التالي ›
      </button>
    </div>
  );
};

/* ─── الصفحة الرئيسية ───────────────────────────────────────── */
const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  // قراءة الفلاتر من الـ URL
  const search   = searchParams.get('search')   || '';
  const category = searchParams.get('category') || '';
  const sort     = searchParams.get('sort')     || '';
  const page     = parseInt(searchParams.get('page') || '1', 10);

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // debounce للبحث
  const searchTimer = useRef(null);
  const [localSearch, setLocalSearch] = useState(search);

  // مزامنة localSearch مع URL عند التنقل
  useEffect(() => {
    setLocalSearch(search);
  }, [search]);

  const updateParam = (key, value) => {
    const p = Object.fromEntries(searchParams.entries());
    if (value) p[key] = value;
    else delete p[key];
    if (key !== 'page') delete p.page; // reset pagination عند تغيير الفلتر
    setSearchParams(p);
  };

  const handleSearchChange = (val) => {
    setLocalSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => updateParam('search', val), 420);
  };

  // جلب الأقسام مرة واحدة
  useEffect(() => {
    getCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  // جلب المنتجات عند تغيير أي فلتر
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = {
      page,
      limit: ITEMS_PER_PAGE,
      ...(search   && { search }),
      ...(category && { category }),
      ...buildSortParam(sort),
    };

    getProducts(params)
      .then((data) => {
        if (cancelled) return;
        const list  = Array.isArray(data) ? data : data.products ?? [];
        const total = data.total ?? data.totalCount ?? list.length;
        setProducts(list);
        setTotalCount(total);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err?.response?.data?.message || 'حدث خطأ أثناء تحميل المنتجات');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [search, category, sort, page]);

  const activeFilters = [search, category, sort].filter(Boolean).length;

  const clearAll = () => {
    setLocalSearch('');
    setSearchParams({});
  };

  return (
    <div
      style={{
        direction: 'rtl',
        minHeight: '100vh',
        background: 'var(--bg-main)',
        fontFamily: 'Cairo, sans-serif',
      }}
    >
      {/* ── Hero header ─────────────────────────────────────── */}
      <div
        style={{
          background: 'var(--gradient)',
          padding: '48px 20px 56px',
          textAlign: 'center',
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* زخرفة خلفية */}
        <div
          style={{
            position: 'absolute',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)',
            top: '-80px',
            left: '-60px',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: '200px',
            height: '200px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.04)',
            bottom: '-50px',
            right: '10%',
            pointerEvents: 'none',
          }}
        />

        <p
          style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '3px',
            textTransform: 'uppercase',
            opacity: 0.7,
            marginBottom: '8px',
          }}
        >
          RAWNAQ COSMETICS
        </p>
        <h1 style={{ fontSize: 'clamp(22px, 4vw, 32px)', fontWeight: 900, margin: '0 0 8px' }}>
          {category && categories.find((c) => c._id === category)
            ? categories.find((c) => c._id === category).name
            : 'جميع المنتجات'}
        </h1>
        {!loading && totalCount > 0 && (
          <p style={{ fontSize: '13px', opacity: 0.8, margin: 0 }}>
            {totalCount} منتج متاح
          </p>
        )}
      </div>

      {/* ── رفع محتوى الفلاتر فوق الـ hero قليلاً ─── */}
      <div className="container" style={{ padding: '0 20px 60px' }}>
        {/* ── بطاقة الفلاتر ─────────────────────────────────── */}
        <div
          style={{
            background: '#fff',
            borderRadius: 'var(--radius-md)',
            padding: '20px 22px',
            marginTop: '-24px',
            marginBottom: '28px',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            position: 'relative',
            zIndex: 10,
          }}
        >
          {/* Row 1: بحث + ترتيب + مسح */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <SearchInput value={localSearch} onChange={handleSearchChange} />
            <SortSelect value={sort} onChange={(v) => updateParam('sort', v)} />

            {activeFilters > 0 && (
              <button
                onClick={clearAll}
                style={{
                  padding: '10px 16px',
                  background: 'var(--primary-light)',
                  color: 'var(--primary)',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '12px',
                  fontWeight: 700,
                  fontFamily: 'Cairo, sans-serif',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#ffd6e7')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--primary-light)')}
              >
                مسح الكل ×{activeFilters > 1 ? ` (${activeFilters})` : ''}
              </button>
            )}
          </div>

          {/* Row 2: بيلات الأقسام */}
          {categories.length > 0 && (
            <div
              style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap',
                alignItems: 'center',
              }}
            >
              <CategoryPill
                label="الكل"
                active={!category}
                onClick={() => updateParam('category', '')}
              />
              {categories.map((cat) => (
                <CategoryPill
                  key={cat._id}
                  label={cat.name}
                  active={category === cat._id}
                  onClick={() => updateParam('category', cat._id)}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── معلومات النتائج ────────────────────────────────── */}
        {!loading && !error && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: 0 }}>
              {search ? (
                <>
                  نتائج البحث عن{' '}
                  <strong style={{ color: 'var(--primary)' }}>"{search}"</strong>
                  {' '}— {totalCount} منتج
                </>
              ) : (
                <>{totalCount} منتج</>
              )}
            </p>
            {totalPages > 1 && (
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                صفحة {page} من {totalPages}
              </p>
            )}
          </div>
        )}

        {/* ── Error ──────────────────────────────────────────── */}
        {error && (
          <div
            style={{
              background: '#fff',
              border: '1.5px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '48px 24px',
              textAlign: 'center',
              color: 'var(--error)',
            }}
          >
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚠️</div>
            <p style={{ fontWeight: 700, marginBottom: '6px' }}>{error}</p>
            <button
              onClick={() => window.location.reload()}
              style={{
                marginTop: '14px',
                padding: '10px 24px',
                background: 'var(--gradient)',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--radius-pill)',
                cursor: 'pointer',
                fontFamily: 'Cairo, sans-serif',
                fontWeight: 700,
                fontSize: '13px',
              }}
            >
              إعادة المحاولة
            </button>
          </div>
        )}

        {/* ── Grid المنتجات ──────────────────────────────────── */}
        {!error && (
          <ProductGrid
            products={products}
            loading={loading}
            emptyMessage={
              search
                ? `لا توجد نتائج لـ "${search}"`
                : category
                ? 'لا توجد منتجات في هذا القسم'
                : 'لا توجد منتجات حالياً'
            }
          />
        )}

        {/* ── Pagination ─────────────────────────────────────── */}
        {!loading && !error && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={(p) => {
              updateParam('page', String(p));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>

      <style>{`
        @media (max-width: 640px) {
          .products-filters-row {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Products;