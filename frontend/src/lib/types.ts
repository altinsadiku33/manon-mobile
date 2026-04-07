export type Condition = "NEW" | "REFURBISHED" | "USED";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "FULFILLED"
  | "CANCELLED";

export interface ProductImage {
  id: string;
  url: string;
  position: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  condition: Condition;
  priceCents: number;
  description: string;
  storage: string | null;
  ram: string | null;
  color: string | null;
  screenSize: string | null;
  battery: string | null;
  stock: number;
  featured: boolean;
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  priceAtPurchase: number;
  nameSnapshot: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  city: string;
  notes: string | null;
  totalCents: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProducts: number;
  lowStock: number;
  pendingOrders: number;
  monthRevenueCents: number;
}
