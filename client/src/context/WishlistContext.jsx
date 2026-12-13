import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { useAuth } from './AuthContext.jsx';
import { useCart } from './CartContext.jsx';
import { useToast } from './ToastContext.jsx';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const { refresh: refreshCart, setDrawerOpen } = useCart();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [ids, setIds] = useState(() => new Set());

  const refresh = useCallback(async () => {
    try {
      const data = await api('/wishlist');
      setItems(data.items);
      setIds(new Set(data.items.map((item) => item.id)));
    } catch {
      setItems([]);
      setIds(new Set());
    }
  }, []);

  useEffect(() => {
    if (!authLoading) refresh();
  }, [authLoading, user?.id, refresh]);

  const toggle = useCallback(
    async (productId) => {
      const saved = ids.has(productId);
      if (saved) {
        setIds((current) => {
          const next = new Set(current);
          next.delete(productId);
          return next;
        });
        setItems((current) => current.filter((item) => item.id !== productId));
        await api(`/wishlist/${productId}`, { method: 'DELETE' });
        toast('Removed from your wishlist');
      } else {
        setIds((current) => new Set(current).add(productId));
        await api('/wishlist', { method: 'POST', body: { productId } });
        toast('Saved to your wishlist', 'success');
      }
      refresh();
    },
    [ids, refresh, toast]
  );

  const moveToCart = useCallback(
    async (productId) => {
      await api(`/wishlist/${productId}/move-to-cart`, { method: 'POST' });
      await Promise.all([refresh(), refreshCart()]);
      setDrawerOpen(true);
      toast('Moved to your cart', 'success');
    },
    [refresh, refreshCart, setDrawerOpen, toast]
  );

  const value = useMemo(() => ({ items, ids, toggle, refresh, moveToCart }), [items, ids, toggle, refresh, moveToCart]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside WishlistProvider');
  return context;
}
