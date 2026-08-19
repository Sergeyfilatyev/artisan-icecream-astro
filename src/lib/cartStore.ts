export interface CartItem {
  id: number;
  slug: string;
  nameRu: string;
  nameEn: string;
  price: number;
  imageUrl: string;
  quantity: number;
}

const CART_STORAGE_KEY = 'artisan_gelato_cart';
const LISTENERS: Set<() => void> = new Set();

export function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(CART_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  LISTENERS.forEach(cb => cb());
  window.dispatchEvent(new CustomEvent('cart_updated', { detail: { items } }));
}

export function addToCart(product: {
  id: number;
  slug: string;
  nameRu: string;
  nameEn: string;
  price: number;
  imageUrl: string;
}) {
  const current = getCart();
  const existing = current.find(item => item.id === product.id);
  if (existing) {
    existing.quantity += 1;
    saveCart([...current]);
  } else {
    saveCart([...current, { ...product, quantity: 1 }]);
  }
}

export function updateQuantity(id: number, delta: number) {
  const current = getCart();
  const updated = current
    .map(item => {
      if (item.id === id) {
        return { ...item, quantity: item.quantity + delta };
      }
      return item;
    })
    .filter(item => item.quantity > 0);
  saveCart(updated);
}

export function removeFromCart(id: number) {
  const current = getCart();
  saveCart(current.filter(item => item.id !== id));
}

export function clearCart() {
  saveCart([]);
}

export function subscribeCart(callback: () => void) {
  LISTENERS.add(callback);
  return () => {
    LISTENERS.delete(callback);
  };
}
