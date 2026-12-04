import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { calculateUnitPrice } from '../config/customizations';

const CART_STORAGE_KEY = 'caffine_cart_v1';
const CartContext = createContext(null);

function makeCartKey(menuItemId, customizations) {
  const sortedAddons = [...(customizations.addons || [])].sort().join('|');
  return `${menuItemId}__${customizations.size}__${customizations.milk}__${customizations.sugar}__${sortedAddons}`;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CART_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          setItems(JSON.parse(raw));
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items)).catch(() => {});
    }
  }, [items, hydrated]);

  const addToCart = (drink, customizations, quantity = 1) => {
    const unitPrice = calculateUnitPrice(drink.price, customizations);
    const key = makeCartKey(drink._id, customizations);

    setItems((prev) => {
      const existingIndex = prev.findIndex((i) => i.key === key);
      if (existingIndex > -1) {
        return prev.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          menuItemId: drink._id,
          name: drink.name,
          image: drink.image,
          basePrice: drink.price,
          unitPrice,
          quantity,
          customizations,
        },
      ];
    });
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setItems([]);
  };

  const value = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    return {
      items,
      subtotal,
      totalCount,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
