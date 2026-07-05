// Общие типы для клиентских компонентов (без зависимости от Prisma)

export interface WoolType {
  id: string;
  name: string;
  pricePerGram: number;
  colorsAvailable: string[];
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface KnittingStyle {
  id: string;
  name: string;
  priceModifier: number;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  basePrice: number;
  weightGrams: number;
  category: string;
  description: string | null;
  image: string | null;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus = "NEW" | "IN_PROGRESS" | "READY" | "SHIPPED";

export interface OrderListItem {
  id: string;
  customerName: string;
  phone: string;
  color: string | null;
  totalPrice: number;
  status: OrderStatus;
  statusLabel: string;
  notes: string | null;
  createdAt: string;
  product: { id: string; name: string; category: string };
  wool: { id: string; name: string; colorsAvailable: string[] };
  knitting: { id: string; name: string };
}

export interface AdminStats {
  totalOrders: number;
  byStatus: Record<OrderStatus, number>;
  totalProducts: number;
  totalRevenue: number;
}
