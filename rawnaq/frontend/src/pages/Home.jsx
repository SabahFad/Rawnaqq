import { getNewArrivals, getOffers } from '../api/productApi';
import HeroBanner        from '../components/home/HeroBanner';
import CategoriesSection from '../components/home/CategoriesSection';
import ProductsSection   from '../components/home/ProductsSection';
import OffersSection     from '../components/home/OffersSection';
import WhyUsSection      from '../components/home/WhyUsSection';

const Home = () => (
  <div className="page-content" style={{ direction: 'rtl' }}>
    {/* البانر الرئيسي */}
    <HeroBanner />

    {/* شريط الضمانات */}
    <WhyUsSection />

    {/* أقسام المتجر */}
    <CategoriesSection />

    {/* وصل حديثاً */}
    <ProductsSection
      title="جديد"
      subtitle="وصل حديثاً"
      fetchFn={getNewArrivals}
      linkTo="/products"
      linkText="عرض الكل"
      emptyIcon="✦"
      emptyText="لا توجد منتجات جديدة حالياً"
    />

    {/* تخفيضات وعروضات */}
    <OffersSection
      title="تخفيضات وعروضات"
      subtitle="العروض الحصرية"
      fetchFn={getOffers}
      discountPercent={20}
    />

    <div style={{ height: '40px' }} />
  </div>
);

export default Home;