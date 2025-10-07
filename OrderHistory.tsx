import { Package } from 'lucide-react';
import { Order, OrderItem, Product } from '../types';

interface OrderHistoryProps {
  orders: Order[];
  orderItems: OrderItem[];
  products: Product[];
}

export default function OrderHistory({ orders, orderItems, products }: OrderHistoryProps) {
  const getOrderItems = (orderId: string) =>
    orderItems.filter(item => item.order_id === orderId);

  const getProduct = (productId: string) =>
    products.find(p => p.id === productId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'доставлен':
        return 'bg-green-100 text-green-800';
      case 'в обработке':
        return 'bg-blue-100 text-blue-800';
      case 'отменен':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Package className="w-6 h-6" />
        Мои заказы
      </h2>

      <div className="space-y-4">
        {orders.map(order => {
          const items = getOrderItems(order.id);

          return (
            <div key={order.id} className="border rounded-lg p-4 hover:shadow-md transition">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-sm text-gray-500">Заказ #{order.id}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString('ru-RU', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>

              <div className="space-y-2 mb-3">
                {items.map(item => {
                  const product = getProduct(item.product_id);
                  if (!product) return null;

                  return (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span className="text-gray-700">
                        {product.name} × {item.quantity}
                      </span>
                      <span className="font-medium">
                        {(item.unit_price * item.quantity).toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <span className="font-semibold">Итого:</span>
                <span className="text-xl font-bold">{order.total_amount.toLocaleString('ru-RU')} ₽</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
