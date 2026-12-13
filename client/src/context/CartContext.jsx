import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';
import { useToast } from './ToastContext.jsx';

const EMPTY = { items: [], subtotal: 0, shipping: 0, total: 0, count: 0, freeShippingFrom: 600 };

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const [cart, setCart] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await api('/cart');
      setCart(data);
    } catch {
      setCart(EMPTY);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) refresh();
  }, [authLoading, user?.id, refresh]);

  const add = useCallback(
    async (productId, { qty = 1, color = '' } = {}) => {
      const data = await api('/cart', { method: 'POST', body: { productId, qty, color } });
      setCart(data);
      setDrawerOpen(true);
      toast('Added to your cart', 'success');
      return data;
    },
    [toast]
  );

  const setQty = useCallback(async (itemId, qty) => {
    const data = await api(`/cart/${itemId}`, { method: 'PATCH', body: { qty } });
    setCart(data);
  }, []);

  const remove = useCallback(async (itemId) => {
    const data = await api(`/cart/${itemId}`, { method: 'DELETE' });
    setCart(data);
  }, []);

  const clear = useCallback(async () => {
    const data = await api('/cart', { method: 'DELETE' });
    setCart(data);
  }, []);

  const value = useMemo(
    () => ({ cart, loading, refresh, add, setQty, remove, clear, drawerOpen, setDrawerOpen }),
    [cart, loading, refresh, add, setQty, remove, clear, drawerOpen]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
