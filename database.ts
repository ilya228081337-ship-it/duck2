import { supabase } from '../lib/supabase';
import type { Database } from '../lib/database.types';

type Profile = Database['public']['Tables']['profiles']['Row'];
type Product = Database['public']['Tables']['products']['Row'];
type Category = Database['public']['Tables']['categories']['Row'];
type Order = Database['public']['Tables']['orders']['Row'];
type OrderItem = Database['public']['Tables']['order_items']['Row'];
type Review = Database['public']['Tables']['reviews']['Row'];
type CartItem = Database['public']['Tables']['cart_items']['Row'];

export const db = {
  async getProfile(userId: string) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  },

  async createProfile(profile: Database['public']['Tables']['profiles']['Insert']) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('profiles')
      .insert(profile)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async getCategories() {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) throw error;
    return data as Category[];
  },

  async getProducts() {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('name');

    if (error) throw error;
    return data as Product[];
  },

  async getProductsByCategory(categoryId: string) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('category_id', categoryId)
      .order('name');

    if (error) throw error;
    return data as Product[];
  },

  async getCartItems(userId: string) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('cart_items')
      .select('*, products(*)')
      .eq('user_id', userId);

    if (error) throw error;
    return data;
  },

  async addToCart(userId: string, productId: string, quantity: number) {
    if (!supabase) throw new Error('Database not available');
    const { data: existing } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing) {
      const { data, error } = await supabase
        .from('cart_items')
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } else {
      const { data, error } = await supabase
        .from('cart_items')
        .insert({ user_id: userId, product_id: productId, quantity })
        .select()
        .single();

      if (error) throw error;
      return data;
    }
  },

  async updateCartItem(itemId: string, quantity: number) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', itemId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async removeCartItem(itemId: string) {
    if (!supabase) throw new Error('Database not available');
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', itemId);

    if (error) throw error;
  },

  async clearCart(userId: string) {
    if (!supabase) throw new Error('Database not available');
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', userId);

    if (error) throw error;
  },

  async createOrder(userId: string, totalAmount: number) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('orders')
      .insert({
        user_id: userId,
        total_amount: totalAmount,
        status: 'в обработке'
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async createOrderItems(items: Database['public']['Tables']['order_items']['Insert'][]) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('order_items')
      .insert(items)
      .select();

    if (error) throw error;
    return data;
  },

  async getUserOrders(userId: string) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(*))')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getReviews(productId?: string) {
    if (!supabase) throw new Error('Database not available');
    let query = supabase
      .from('reviews')
      .select('*, profiles(first_name, last_name)');

    if (productId) {
      query = query.eq('product_id', productId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createReview(review: Database['public']['Tables']['reviews']['Insert']) {
    if (!supabase) throw new Error('Database not available');
    const { data, error } = await supabase
      .from('reviews')
      .insert(review)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
};
