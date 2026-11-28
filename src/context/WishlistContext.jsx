import { useCallback, useMemo, useState } from "react";
import { useAuth } from "./useAuth";
import { WishlistContext } from "./wishlistStore";

const STORAGE_KEY = "wishlists";

const readStore = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeStore = (store) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    return;
  }
};

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const userKey = user?.user_id ? String(user.user_id) : null;
  const [store, setStore] = useState(readStore);

  const wishlistIds = useMemo(
    () => (userKey ? store[userKey] ?? [] : []),
    [store, userKey]
  );

  const toggleWishlist = useCallback(
    (productId) => {
      if (!userKey) return;
      setStore((current) => {
        const list = current[userKey] ?? [];
        const next = list.includes(productId)
          ? list.filter((id) => id !== productId)
          : [...list, productId];
        const updated = { ...current, [userKey]: next };
        writeStore(updated);
        return updated;
      });
    },
    [userKey]
  );

  const isWishlisted = useCallback(
    (productId) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const value = useMemo(
    () => ({
      wishlistIds,
      wishlistCount: wishlistIds.length,
      isWishlisted,
      toggleWishlist,
    }),
    [wishlistIds, isWishlisted, toggleWishlist]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
}