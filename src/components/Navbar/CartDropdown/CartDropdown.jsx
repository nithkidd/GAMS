"use client"

import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"

export default function CartDropdown({
  isCartOpen,
  setIsCartOpen,
  cartItems,
  removeFromCart,
  updateQuantity,
  getTotalPrice,
  getCartCount,
  theme,
  isLoggedIn,
  handleCartClick,
}) {
  const navigate = useNavigate()

  if (!isLoggedIn) return null

  return (
    <div className="relative">
      <motion.button
        id="cartButton"
        onClick={handleCartClick}
        className="p-2 rounded-full hover:bg-primary/10 active:bg-primary/20
          transition-all duration-300 ease-in-out flex items-center text-primary"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Open cart"
      >
        <div className="relative">
          <svg
            className="h-5 w-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          {getCartCount() > 0 && (
            <motion.span
              className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center shadow"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              key={getCartCount()}
            >
              {getCartCount()}
            </motion.span>
          )}
        </div>
        <span className="hidden md:inline ml-2">Cart</span>
      </motion.button>

      {/* Cart dropdown content */}
      {isCartOpen && (
        <motion.div
          id="cartDropdown"
          className="absolute right-0 mt-2 w-72 bg-nav shadow-lg rounded-md py-2 z-50 border border-primary/10"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="px-4 py-2 border-b border-primary/10">
            <h3 className="text-lg font-medium text-primary">Your Cart</h3>
          </div>
          <div className="max-h-60 overflow-y-auto">
            {cartItems.length > 0 ? (
              cartItems.map((item, index) => (
                <div key={index} className="px-4 py-3 border-b border-primary/10">
                  <div className="flex justify-between mb-1">
                    <Link
                      to={`/product/${item.id}`}
                      className="text-sm font-medium text-primary hover:text-accent transition-colors duration-300"
                    >
                      {item.name}
                    </Link>
                    <span className="text-xs font-medium text-primary/70">{item.price}</span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => {
                          if (item.quantity > 1) {
                            updateQuantity(item.id, item.quantity - 1)
                          } else {
                            removeFromCart(item.id)
                          }
                        }}
                        className={`p-1 rounded-md hover:bg-primary/10 text-primary/70`}
                        aria-label="Decrease quantity"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                      </button>
                      <span className="text-xs font-medium text-primary min-w-[20px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className={`p-1 rounded-md hover:bg-primary/10 text-primary/70`}
                        aria-label="Increase quantity"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-700 transition-colors duration-300 p-1 rounded-md hover:bg-primary/10"
                      aria-label="Remove item"
                    >
                      <svg
                        className="h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-4 py-6 text-center text-primary/70">Your cart is empty</div>
            )}
          </div>
          <div className="px-4 py-3 border-t border-primary/10">
            <div className="flex justify-between mb-3">
              <span className="font-medium text-primary">Total:</span>
              <span className="font-bold text-primary">${getTotalPrice()}</span>
            </div>
            <button
              onClick={() => navigate("/cart")}
              className={`w-full text-center py-2 px-4 rounded-md font-medium transition-all duration-300 ${
                cartItems.length === 0 ? "opacity-50 cursor-not-allowed" : ""
              } ${
                theme === "dark" ? "bg-white text-black hover:bg-white/90" : "bg-black text-white hover:bg-black/90"
              }`}
              disabled={cartItems.length === 0}
            >
              View Cart
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}
