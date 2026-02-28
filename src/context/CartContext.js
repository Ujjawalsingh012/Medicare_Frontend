import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartAPI } from '../api/services';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const { user, isCustomer } = useAuth();

  useEffect(() => {
    if (user && isCustomer()) {
      fetchCart();
    } else {
      setCartItems([]);
      setCartCount(0);
    }
  }, [user]);

  const fetchCart = async () => {
    try {
      const res = await cartAPI.get();
      const items = res.data.data || [];
      setCartItems(items);
      setCartCount(items.length);
    } catch (err) {
      console.error('Failed to fetch cart:', err);
    }
  };

  const addToCart = async (medicineId, quantity = 1) => {
    await cartAPI.add({ medicineId, quantity });
    await fetchCart();
  };

  const removeFromCart = async (medicineId) => {
    await cartAPI.remove(medicineId);
    await fetchCart();
  };

  const clearCart = async () => {
    await cartAPI.clear();
    setCartItems([]);
    setCartCount(0);
  };

  return (
    <CartContext.Provider value={{ cartItems, cartCount, fetchCart, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
};
