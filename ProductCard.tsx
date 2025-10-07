import { Star, ShoppingCart } from 'lucide-react';
import { Product, Review } from '../types';

interface ProductCardProps {
  product: Product;
  reviews: Review[];
  onAddToCart: (productId: string) => void;
}

export default function ProductCard({ product, reviews, onAddToCart }: ProductCardProps) {
  const productReviews = reviews.filter(r => r.product_id === product.id);
  const avgRating = productReviews.length > 0
    ? productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length
    : 0;

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
      <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
        <div className="text-6xl">📦</div>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>

        {productReviews.length > 0 && (
          <div className="flex items-center space-x-1 mb-3">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{avgRating.toFixed(1)}</span>
            <span className="text-sm text-gray-500">({productReviews.length})</span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-gray-900">
            {product.price.toLocaleString('ru-RU')} ₽
          </span>
          <button
            onClick={() => onAddToCart(product.id)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>В корзину</span>
          </button>
        </div>
      </div>
    </div>
  );
}
