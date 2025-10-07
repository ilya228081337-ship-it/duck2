import { User, Category, Product, Order, OrderItem, Review, CartItem } from './types';

export const mockUsers: User[] = [
  { id: '1', email: 'ivan@example.com', first_name: 'Ivan', last_name: 'Petrov' },
  { id: '2', email: 'maria@example.com', first_name: 'Maria', last_name: 'Sidorova' },
];

export const mockCategories: Category[] = [
  { id: '1', name: 'Электроника', parent_id: null },
  { id: '2', name: 'Смартфоны', parent_id: '1' },
  { id: '3', name: 'Ноутбуки', parent_id: '1' },
  { id: '4', name: 'Одежда', parent_id: null },
  { id: '5', name: 'Мужская одежда', parent_id: '4' },
  { id: '6', name: 'Женская одежда', parent_id: '4' },
];

export const mockProducts: Product[] = [
  {
    id: '1',
    category_id: '2',
    name: 'iPhone 15 Pro',
    price: 89990,
    description: 'Новейший флагманский смартфон от Apple',
  },
  {
    id: '2',
    category_id: '2',
    name: 'Samsung Galaxy S24',
    price: 74990,
    description: 'Мощный Android-смартфон',
  },
  {
    id: '3',
    category_id: '3',
    name: 'MacBook Pro 14"',
    price: 179990,
    description: 'Профессиональный ноутбук с чипом M3',
  },
  {
    id: '4',
    category_id: '3',
    name: 'Dell XPS 15',
    price: 134990,
    description: 'Высокопроизводительный ноутбук для работы',
  },
  {
    id: '5',
    category_id: '5',
    name: 'Мужская куртка',
    price: 8990,
    description: 'Стильная демисезонная куртка',
  },
  {
    id: '6',
    category_id: '6',
    name: 'Женское платье',
    price: 5990,
    description: 'Элегантное вечернее платье',
  },
];

export const mockOrders: Order[] = [
  {
    id: '1',
    user_id: '1',
    status: 'доставлен',
    total_amount: 89990,
    created_at: '2025-09-15T10:30:00Z',
  },
  {
    id: '2',
    user_id: '1',
    status: 'в обработке',
    total_amount: 14980,
    created_at: '2025-10-01T14:20:00Z',
  },
];

export const mockOrderItems: OrderItem[] = [
  { id: '1', order_id: '1', product_id: '1', quantity: 1, unit_price: 89990 },
  { id: '2', order_id: '2', product_id: '5', quantity: 1, unit_price: 8990 },
  { id: '3', order_id: '2', product_id: '6', quantity: 1, unit_price: 5990 },
];

export const mockReviews: Review[] = [
  {
    id: '1',
    user_id: '1',
    product_id: '1',
    rating: 5,
    comment: 'Отличный телефон! Очень доволен покупкой.',
  },
  {
    id: '2',
    user_id: '2',
    product_id: '2',
    rating: 4,
    comment: 'Хороший смартфон, но батарея могла быть лучше.',
  },
];

export const mockCartItems: CartItem[] = [
  { id: '1', user_id: '1', product_id: '3', quantity: 1 },
  { id: '2', user_id: '2', product_id: '4', quantity: 1 },
];

export const currentUserId = '1';
