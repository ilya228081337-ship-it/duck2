export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
}

export interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  price: number;
  image?: string;
  description?: string;
}

export interface Order {
  id: string;
  user_id: string;
  status: string;
  total_amount: number;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
}

export interface Review {
  id: string;
  user_id: string;
  product_id: string;
  rating: number;
  comment: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
}
