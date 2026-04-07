export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  priceCents: number;
  imageUrl: string;
  quantity: number;
  maxStock: number;
}

export const CART_STORAGE_KEY = "manon:cart:v1";

export const calcTotalCents = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);

export const calcItemCount = (items: CartItem[]): number =>
  items.reduce((sum, item) => sum + item.quantity, 0);
