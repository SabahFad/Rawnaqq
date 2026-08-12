import { createContext, useState, useEffect, useCallback } from 'react';

export const CartContext = createContext(null);

const CART_KEY = 'rawnaq_cart';

const loadCart = () => {
  try {
    const stored = localStorage.getItem(CART_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveCart = (items) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
};

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(loadCart);

  // حفظ تلقائي عند كل تغيير
  useEffect(() => {
    saveCart(items);
  }, [items]);

  // إضافة منتج
  const addToCart = useCallback((product, quantity = 1) => {
    setItems((prev) => {
      const exists = prev.find((i) => i._id === product._id);
      if (exists) {
        return prev.map((i) =>
          i._id === product._id
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
            : i
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          brand: product.brand,
          price: product.discountPrice > 0 ? product.discountPrice : product.price,
          originalPrice: product.price,
          image: product.images?.[0] || '',
          stock: product.stock,
          quantity,
        },
      ];
    });
  }, []);

  // حذف منتج
  const removeFromCart = useCallback((productId) => {
    setItems((prev) => prev.filter((i) => i._id !== productId));
  }, []);

  // تحديث الكمية
  const updateQuantity = useCallback((productId, quantity) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((i) =>
        i._id === productId
          ? { ...i, quantity: Math.min(quantity, i.stock) }
          : i
      )
    );
  }, []);

  // تفريغ السلة
  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  // حسابات
  const itemCount  = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal   = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping   = subtotal === 0 ? 0 : subtotal >= 200 ? 0 : 15;
  const totalPrice = subtotal + shipping;

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        shipping,
        totalPrice,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};