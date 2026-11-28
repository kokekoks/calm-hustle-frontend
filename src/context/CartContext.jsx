import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";
import { CartContext } from "./cartContext";

const STORAGE_KEY = "carts";

function readCarts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

const sameLine = (item, productId, size) =>
  item.product_id === productId && (item.size ?? null) === (size ?? null);

export default function CartProvider({ children }) {
  const { user } = useAuth();
  const userKey = user ? String(user.user_id) : "guest";
  const [carts, setCarts] = useState(readCarts);
  const items = carts[userKey] ?? [];

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(carts));
    } catch {
      return;
    }
  }, [carts]);

  const update = (change) =>
    setCarts((current) => ({
      ...current,
      [userKey]: change(current[userKey] ?? []),
    }));

  const addItem = (product, quantity = 1, size = "M") => {
    const stock = Number(product.stock ?? 0);
    if (stock <= 0) return;
    update((list) => {
      const existing = list.find((item) => sameLine(item, product.product_id, size));
      if (existing) {
        return list.map((item) =>
          sameLine(item, product.product_id, size)
            ? { ...item, stock, quantity: Math.min(item.quantity + quantity, stock) }
            : item
        );
      }
      return [
        ...list,
        {
          product_id: product.product_id,
          name: product.name,
          price: Number(product.price),
          image: product.image || null,
          size,
          stock,
          quantity: Math.min(quantity, stock),
        },
      ];
    });
  };

  const updateQuantity = (productId, size, quantity) =>
    update((list) =>
      list.map((item) =>
        sameLine(item, productId, size)
          ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) }
          : item
      )
    );

  const removeItem = (productId, size) =>
    update((list) => list.filter((item) => !sameLine(item, productId, size)));

  const clearCart = () => update(() => []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = { items, totalItems, subtotal, addItem, updateQuantity, removeItem, clearCart };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}