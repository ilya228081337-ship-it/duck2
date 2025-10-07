import { useState, useEffect } from 'react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import OrderHistory from './components/OrderHistory';
import AuthModal from './components/AuthModal';
import { auth } from './services/auth';
import { db } from './services/database';
import {
  mockUsers,
  mockCategories,
  mockProducts,
  mockOrders,
  mockOrderItems,
  mockReviews,
} from './mockData';

interface Product {
  id: string;
  category_id: string | null;
  name: string;
  description: string;
  price: number;
  image: string | null;
}

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
}

interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
}

function App() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [useDatabase, setUseDatabase] = useState(false);

  useEffect(() => {
    loadMockData();

    const subscription = auth.onAuthStateChange(async (user) => {
      setUser(user);
      if (user) {
        try {
          const userProfile = await db.getProfile(user.id);
          setProfile(userProfile);
          await loadData(user.id);
          setUseDatabase(true);
        } catch (error) {
          console.error('Database error, using mock data:', error);
          setUseDatabase(false);
          loadMockData();
        }
      } else {
        setProfile(null);
        loadMockData();
      }
      setLoading(false);
    });

    setLoading(false);

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadData = async (userId: string) => {
    try {
      const [categoriesData, productsData, cartData, ordersData] = await Promise.all([
        db.getCategories(),
        db.getProducts(),
        db.getCartItems(userId),
        db.getUserOrders(userId),
      ]);

      setCategories(categoriesData);
      setProducts(productsData);
      setCartItems(cartData.map(item => ({
        id: item.id,
        user_id: item.user_id,
        product_id: item.product_id,
        quantity: item.quantity,
      })));
      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading data:', error);
      loadMockData();
      setUseDatabase(false);
    }
  };

  const loadMockData = () => {
    setCategories(mockCategories);
    setProducts(mockProducts);
    setCartItems([]);
    setOrders([]);
  };

  const handleAddToCart = async (productId: string) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    try {
      if (useDatabase) {
        await db.addToCart(user.id, productId, 1);
        const cartData = await db.getCartItems(user.id);
        setCartItems(cartData.map(item => ({
          id: item.id,
          user_id: item.user_id,
          product_id: item.product_id,
          quantity: item.quantity,
        })));
      } else {
        const existingItem = cartItems.find(item => item.product_id === productId);
        if (existingItem) {
          setCartItems(cartItems.map(item =>
            item.product_id === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ));
        } else {
          const newItem: CartItem = {
            id: Date.now().toString(),
            user_id: user.id,
            product_id: productId,
            quantity: 1,
          };
          setCartItems([...cartItems, newItem]);
        }
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Ошибка при добавлении в корзину');
    }
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      if (useDatabase) {
        await db.updateCartItem(itemId, newQuantity);
        const cartData = await db.getCartItems(user.id);
        setCartItems(cartData.map(item => ({
          id: item.id,
          user_id: item.user_id,
          product_id: item.product_id,
          quantity: item.quantity,
        })));
      } else {
        setCartItems(cartItems.map(item =>
          item.id === itemId ? { ...item, quantity: newQuantity } : item
        ));
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      if (useDatabase) {
        await db.removeCartItem(itemId);
        const cartData = await db.getCartItems(user.id);
        setCartItems(cartData.map(item => ({
          id: item.id,
          user_id: item.user_id,
          product_id: item.product_id,
          quantity: item.quantity,
        })));
      } else {
        setCartItems(cartItems.filter(item => item.id !== itemId));
      }
    } catch (error) {
      console.error('Error removing item:', error);
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    try {
      const total = cartItems.reduce((sum, item) => {
        const product = products.find(p => p.id === item.product_id);
        return sum + (product?.price || 0) * item.quantity;
      }, 0);

      if (useDatabase) {
        const order = await db.createOrder(user.id, total);

        const orderItems = cartItems.map(item => {
          const product = products.find(p => p.id === item.product_id);
          return {
            order_id: order.id,
            product_id: item.product_id,
            quantity: item.quantity,
            unit_price: product?.price || 0,
          };
        });

        await db.createOrderItems(orderItems);
        await db.clearCart(user.id);

        const ordersData = await db.getUserOrders(user.id);
        setOrders(ordersData);
        setCartItems([]);
      } else {
        alert('Заказ оформлен! Войдите в систему, чтобы заказы сохранялись в базе данных.');
        setCartItems([]);
      }

      setIsCartOpen(false);
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Ошибка при оформлении заказа');
    }
  };

  const handleSignOut = async () => {
    try {
      await auth.signOut();
      setUser(null);
      setProfile(null);
      setCartItems([]);
      setOrders([]);
      loadMockData();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const mainCategories = categories.filter(c => c.parent_id === null);

  const filteredProducts = selectedCategory
    ? products.filter(p => {
        const category = categories.find(c => c.id === p.category_id);
        return category?.id === selectedCategory || category?.parent_id === selectedCategory;
      })
    : products;

  const mockCurrentUser = mockUsers[0];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl">Загрузка...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        cartItemsCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
        currentUser={profile || mockCurrentUser}
        onCartClick={() => setIsCartOpen(true)}
        isAuthenticated={!!user}
        onAuthClick={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!user && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-blue-800">
              Войдите или зарегистрируйтесь, чтобы оформлять заказы и сохранять их в базе данных!
            </p>
          </div>
        )}

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Категории</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg transition ${
                selectedCategory === null
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-100'
              }`}
            >
              Все товары
            </button>
            {mainCategories.map(category => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-lg transition ${
                  selectedCategory === category.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-bold mb-6">Товары</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                reviews={mockReviews}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </div>

        {user && orders.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Мои заказы</h2>
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-lg shadow-md p-6 mb-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-sm text-gray-500">Заказ #{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString('ru-RU')}
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {order.status}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  {order.order_items?.map((item: any) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.products?.name} × {item.quantity}</span>
                      <span className="font-medium">
                        {(item.unit_price * item.quantity).toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-4 border-t">
                  <span className="font-semibold">Итого:</span>
                  <span className="text-xl font-bold">
                    {order.total_amount.toLocaleString('ru-RU')} ₽
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Cart
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        products={products}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleCheckout}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {}}
      />
    </div>
  );
}

export default App;
