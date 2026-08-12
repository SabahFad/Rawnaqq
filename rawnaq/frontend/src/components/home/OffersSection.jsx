import ProductsSection from './ProductsSection';

/**
 * قسم "تخفيضات وعروض"
 * غلاف فوق ProductsSection — نفس الكرت نفس التصميم،
 * بس الـ fetchFn بتجيب بس المنتجات يلي عليها خصم فعلي.
 */
const OffersSection = ({
  title      = 'تخفيضات وعروضات',
  subtitle   = 'العروض الحصرية',
  fetchFn,
  linkTo     = '/products',
  linkText   = 'عرض كل العروض',
  emptyIcon  = '🏷️',
  emptyText  = 'لا توجد عروض حالياً',
}) => (
  <ProductsSection
    title={title}
    subtitle={subtitle}
    fetchFn={fetchFn}
    linkTo={linkTo}
    linkText={linkText}
    emptyIcon={emptyIcon}
    emptyText={emptyText}
  />
);

export default OffersSection;