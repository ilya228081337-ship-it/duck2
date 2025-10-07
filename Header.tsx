import { ShoppingCart, User, LogOut, LogIn } from 'lucide-react';

interface HeaderProps {
  cartItemsCount: number;
  currentUser: { first_name: string; last_name: string };
  onCartClick: () => void;
  isAuthenticated: boolean;
  onAuthClick: () => void;
  onSignOut: () => void;
}

export default function Header({
  cartItemsCount,
  currentUser,
  onCartClick,
  isAuthenticated,
  onAuthClick,
  onSignOut
}: HeaderProps) {
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-gray-900">Интернет-магазин</h1>
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center space-x-2 text-gray-700">
                  <User className="w-5 h-5" />
                  <span className="text-sm">
                    {currentUser.first_name} {currentUser.last_name}
                  </span>
                </div>

                <button
                  onClick={onSignOut}
                  className="flex items-center space-x-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm">Выйти</span>
                </button>
              </>
            ) : (
              <button
                onClick={onAuthClick}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition"
              >
                <LogIn className="w-4 h-4" />
                <span className="text-sm">Войти</span>
              </button>
            )}

            <button
              onClick={onCartClick}
              className="relative flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <ShoppingCart className="w-5 h-5" />
              <span>Корзина</span>
              {cartItemsCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
                  {cartItemsCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
