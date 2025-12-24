"use client"

import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"

export default function UserProfileDropdown({
  isLoggedIn,
  isUserMenuOpen,
  setIsUserMenuOpen,
  setIsCartOpen,
  user,
  getUserDisplayName,
  handleLogout,
}) {
  const navigate = useNavigate()

  if (!isLoggedIn) {
    return (
      <div className="flex items-center lg:space-x-3 md:space-x-2">
        <Link
          to="/login"
          className="lg:px-3 md:px-2 py-1.5 text-sm font-medium text-primary border border-primary/60 rounded-md hover:bg-primary/10 transition-all duration-300 ease-in-out"
        >
          Log In
        </Link>
        <Link
          to="/signup"
          className={`lg:px-3 md:px-2 py-1.5 text-sm font-medium rounded-md shadow-sm transition-all duration-300 ease-in-out bg-black text-white hover:bg-black/90 dark:bg-white dark:text-black dark:hover:bg-white/90`}
        >
          Sign Up
        </Link>
      </div>
    )
  }

  return (
    <div className="relative">
      <motion.button
        id="userButton"
        onClick={() => {
          if (window.innerWidth < 768) {
            navigate("/account")
          } else {
            setIsUserMenuOpen(!isUserMenuOpen)
            setIsCartOpen(false)
          }
        }}
        className="p-2 rounded-full hover:bg-primary/10 active:bg-primary/20
          transition-all duration-300 ease-in-out flex items-center text-primary"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        aria-label="User menu"
      >
        {user && user.profileImage ? (
          <div className="h-6 w-6 rounded-full overflow-hidden border border-primary/20">
            <img
              src={user.profileImage || "/placeholder.svg"}
              alt={getUserDisplayName()}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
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
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
        )}
        <span className="hidden md:inline ml-2">{getUserDisplayName()}</span>
      </motion.button>

      {/* Enhanced User Profile Popup for Desktop */}
      {isUserMenuOpen && (
        <motion.div
          id="userDropdown"
          className="absolute right-0 mt-2 w-72 bg-nav shadow-lg rounded-xl z-50 border border-primary/10 overflow-hidden"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Profile Header with Banner */}
          <div className="bg-accent/80 h-16 relative">
            {user?.bannerImage ? (
              <img
                src={user.bannerImage || "/placeholder.svg"}
                alt="Profile banner"
                className="w-full h-full object-cover"
              />
            ) : null}
            <div className="absolute -bottom-8 left-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-nav overflow-hidden bg-primary/10 flex items-center justify-center">
                  {user?.profileImage ? (
                    <img
                      src={user.profileImage || "/placeholder.svg"}
                      alt={getUserDisplayName()}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-2xl font-bold text-primary">
                      {getUserDisplayName().charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="absolute bottom-0 right-0 w-4 h-4 rounded-full bg-green-500 border-2 border-nav"></div>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="pt-10 pb-2 px-4">
            <div className="mb-3">
              <h3 className="font-bold text-primary text-lg">{getUserDisplayName()}</h3>
              <p className="text-primary/60 text-sm">{user?.email || ""}</p>
            </div>

            {/* Profile Connections */}
            {user?.connections && (
              <div className="mb-3">
                <h4 className="text-xs font-semibold text-primary/60 uppercase mb-1">Connections</h4>
                <div className="flex items-center gap-1">
                  {user.connections.map((connection, index) => (
                    <div key={index} className="w-6 h-6 rounded-full bg-primary/10 overflow-hidden">
                      {connection.image ? (
                        <img
                          src={connection.image || "/placeholder.svg"}
                          alt={connection.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs font-bold text-primary">
                          {connection.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  ))}
                  {!user.connections.length && (
                    <span className="text-xs text-primary/60">No connections yet</span>
                  )}
                </div>
              </div>
            )}

            {/* Menu Options */}
            <div className="border-t border-primary/10 mt-2 pt-2">
              <Link
                to="/account"
                className="flex items-center gap-2 px-2 py-2 text-sm text-primary hover:bg-primary/10 rounded-md transition-all duration-300"
              >
                <svg
                  className="h-4 w-4 text-primary/70"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                My Account
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-2 py-2 text-sm text-primary hover:bg-primary/10 rounded-md transition-all duration-300"
              >
                <svg
                  className="h-4 w-4 text-primary/70"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                Sign Out
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  )
}
