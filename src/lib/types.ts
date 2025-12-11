export interface User {
  id: number;
  username: string;
  role: 'user' | 'admin';
}

export interface Category {
  id: number;
  name: string;
  description: string;
  image: string;
  product_count?: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  category_id: number | null;
  category_name?: string;
  created_at: string;
}

export interface CartItem {
  id: number;
  user_id: number;
  product_id: number;
  quantity: number;
  name: string;
  price: number;
  image: string;
  stock: number;
}

export interface Favorite {
  favorite_id: number;
  added_at: string;
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  stock: number;
  category_id: number;
  category_name: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface Order {
  id: number;
  user_id: number;
  total: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  created_at: string;
  username?: string;
  items: OrderItem[];
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: number;
  created_at: string;
}

export interface AdminStats {
  totalUsers: number;
  totalProducts: number;
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  unreadMessages: number;
  lowStock: number;
  recentOrders: Order[];
  topProducts: { id: number; name: string; image: string; total_sold: number }[];
}
