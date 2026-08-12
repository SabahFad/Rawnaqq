import { AuthProvider }      from './context/AuthContext';
import { CartProvider }      from './context/CartContext';
import { WishlistProvider }  from './context/WishlistContext';
import { ToastProvider }     from './context/ToastContext';
import Toast                 from './components/common/Toast';
import AppRouter             from './router';

const App = () => (
  <ToastProvider>
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <AppRouter />
          <Toast />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  </ToastProvider>
);

export default App;