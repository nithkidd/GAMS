"use client"

import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import { Link, useNavigate } from "react-router-dom"
import { ThemeToggle } from "../context/ThemeToggle"
import { useTheme } from "../context/ThemeContext"
import { useAuth } from "../context/SupabaseAuthContext"
import { useCart } from "../context/CartContext"
import { searchCategories } from "./SearchCategories"

// Import subcomponents
import LogoutAnimation from "./Navbar/LogoutAnimation/LogoutAnimation"
import CategoriesMenu from "./Navbar/CategoriesMenu/CategoriesMenu"
import DesktopSearchBar from "./Navbar/DesktopSearchBar/DesktopSearchBar"
import CartDropdown from "./Navbar/CartDropdown/CartDropdown"
import UserProfileDropdown from "./Navbar/UserProfileDropdown/UserProfileDropdown"
import MobileSearchOverlay from "./Navbar/MobileSearchOverlay/MobileSearchOverlay"

// Navigation items
const navItems = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "shop" },
  { name: "About Us", href: "about" },
  { name: "Contact Us", href: "contact" },
]

// Note: CSS class styles should be defined in a CSS file, not in inline styles object
// These were causing React warnings about unsupported style properties

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const { theme } = useTheme()
  const { isLoggedIn, user, logout } = useAuth()
  const { cartItems, removeFromCart, updateQuantity, getTotalPrice, getCartCount } = useCart()
  const navigate = useNavigate()
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const searchInputRef = useRef(null)
  const desktopSearchContainerRef = useRef(null)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isFullScreenSearchActive, setIsFullScreenSearchActive] = useState(false)
  const [searchCategory, setSearchCategory] = useState("all")
  const fullScreenSearchRef = useRef(null)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [expandedMobileCategories, setExpandedMobileCategories] = useState({})
  const [isMobile, setIsMobile] = useState(false)

  const cssVariables = {
    "--primary-rgb": theme === "dark" ? "255, 255, 255" : "0, 0, 0",
    "--accent-color": theme === "dark" ? "#a78bfa" : "#6366f1",
    "--search-shadow": theme === "dark" ? "0 4px 12px rgba(0, 0, 0, 0.3)" : "0 4px 12px rgba(0, 0, 0, 0.1)",
    "--search-focus-shadow": theme === "dark" ? "0 6px 16px rgba(0, 0, 0, 0.4)" : "0 6px 16px rgba(0, 0, 0, 0.15)",
  }

  // Check if we're on mobile
  useEffect(() => {
    const checkIfMobile = () => {
      setIsMobile(window.innerWidth < 768)
    }
    checkIfMobile()
    window.addEventListener("resize", checkIfMobile)
    return () => window.removeEventListener("resize", checkIfMobile)
  }, [])

  // Toggle mobile category expansion
  const toggleMobileCategory = (categoryName) => {
    setExpandedMobileCategories((prev) => ({
      ...prev,
      [categoryName]: !prev[categoryName],
    }))
  }

  // Handle search submission
  const handleSearch = () => {
    if (searchTerm.trim()) {
      const searchUrl =
        searchCategory === "all"
          ? `/search?q=${encodeURIComponent(searchTerm.trim())}`
          : `/search?q=${encodeURIComponent(searchTerm.trim())}&category=${searchCategory}`
      navigate(searchUrl)
      setShowSuggestions(false)
    }
  }

  const openFullScreenSearch = () => {
    setIsFullScreenSearchActive(true)
    setTimeout(() => {
      if (fullScreenSearchRef.current) {
        fullScreenSearchRef.current.focus()
      }
    }, 100)
  }

  const closeFullScreenSearch = () => {
    setIsFullScreenSearchActive(false)
    setShowSuggestions(false)
  }

  const handleCategoryChange = (category) => {
    setSearchCategory(category)
  }

  // Add scroll event listener
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isCartOpen && !event.target.closest("#cartDropdown") && !event.target.closest("#cartButton")) {
        setIsCartOpen(false)
      }
      if (isUserMenuOpen && !event.target.closest("#userDropdown") && !event.target.closest("#userButton")) {
        setIsUserMenuOpen(false)
      }
      if (
        showSuggestions &&
        !event.target.closest("#desktopSearchContainer") &&
        !event.target.closest("#mobileSearchContainer")
      ) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [isCartOpen, isUserMenuOpen, showSuggestions])

  // Handle body scroll lock when categories menu is open
  useEffect(() => {
    document.body.style.overflow = isCategoriesOpen ? "hidden" : ""
    return () => {
      document.body.style.overflow = ""
    }
  }, [isCategoriesOpen])

  // Handle body scroll lock when full-screen search is active
  useEffect(() => {
    if (isFullScreenSearchActive) {
      document.body.style.overflow = "hidden"
    } else if (!isCategoriesOpen) {
      document.body.style.overflow = ""
    }
    return () => {
      if (!isCategoriesOpen) {
        document.body.style.overflow = ""
      }
    }
  }, [isFullScreenSearchActive, isCategoriesOpen])

  // Handle ESC key to close the full-screen search
  useEffect(() => {
    const handleEscKey = (e) => {
      if (e.key === "Escape" && isFullScreenSearchActive) {
        closeFullScreenSearch()
      }
    }
    document.addEventListener("keydown", handleEscKey)
    return () => document.removeEventListener("keydown", handleEscKey)
  }, [isFullScreenSearchActive])

  // Handle logout with animation
  const handleLogout = () => {
    setIsLoggingOut(true)
    setIsUserMenuOpen(false)
    setTimeout(() => {
      logout()
      navigate("/login")
      setIsLoggingOut(false)
    }, 800)
  }

  // Navigate to cart page
  const handleCartClick = () => {
    if (window.innerWidth < 768) {
      navigate("/cart")
    } else {
      setIsCartOpen(!isCartOpen)
    }
  }

  // Get user's first name or username
  const getUserDisplayName = () => {
    if (!user) return "Account"
    if (user.firstName) {
      return user.firstName
    } else if (user.name) {
      return user.name.split(" ")[0]
    } else if (user.email) {
      return user.email.split("@")[0]
    } else {
      return "Account"
    }
  }

  // Toggle categories menu
  const toggleCategories = () => {
    setIsCategoriesOpen(!isCategoriesOpen)
    if (!isCategoriesOpen) {
      setIsOpen(false)
      setIsCartOpen(false)
      setIsUserMenuOpen(false)
      if (isMobile) {
        setExpandedMobileCategories({})
      } else {
        setSelectedCategory(searchCategories[0]?.name || null)
      }
    }
  }

  return (
    <>
      {/* Logout Animation Overlay */}
      <LogoutAnimation isLoggingOut={isLoggingOut} />

      {/* Categories Full Screen Menu */}
      <CategoriesMenu
        isCategoriesOpen={isCategoriesOpen}
        toggleCategories={toggleCategories}
        searchCategories={searchCategories}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        expandedMobileCategories={expandedMobileCategories}
        toggleMobileCategory={toggleMobileCategory}
        isMobile={isMobile}
      />

      <nav className={`bg-nav shadow transition-all duration-300 ease-in-out ${isScrolled ? "py-1" : "py-3"}`} style={cssVariables}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main navbar with logo, search, and user controls */}
          <div className="flex justify-between items-center h-16">
            {/* Left: Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link
                to="/"
                className="text-xl font-bold text-primary transform transition-transform duration-300 hover:scale-105"
              >
                <img
                  src="CS-logo-removebg-preview.png"
                  alt="logo"
                  className="h-12 w-auto transition-all duration-300"
                  style={{ filter: "var(--logo-filter)" }}
                />
              </Link>
            </div>

            {/* Center: Desktop Search Bar */}
            <DesktopSearchBar
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              handleSearch={handleSearch}
              isSearchFocused={isSearchFocused}
              setIsSearchFocused={setIsSearchFocused}
              showSuggestions={showSuggestions}
              setShowSuggestions={setShowSuggestions}
              searchInputRef={searchInputRef}
              desktopSearchContainerRef={desktopSearchContainerRef}
              theme={theme}
            />

            {/* Right side controls - hidden on mobile */}
            <div className="hidden md:flex items-center lg:space-x-4 md:space-x-2">
              {/* Cart Dropdown */}
              <CartDropdown
                isCartOpen={isCartOpen}
                setIsCartOpen={setIsCartOpen}
                cartItems={cartItems}
                removeFromCart={removeFromCart}
                updateQuantity={updateQuantity}
                getTotalPrice={getTotalPrice}
                getCartCount={getCartCount}
                theme={theme}
                isLoggedIn={isLoggedIn}
                handleCartClick={handleCartClick}
              />

              {/* User Profile Dropdown */}
              <UserProfileDropdown
                isLoggedIn={isLoggedIn}
                isUserMenuOpen={isUserMenuOpen}
                setIsUserMenuOpen={setIsUserMenuOpen}
                setIsCartOpen={setIsCartOpen}
                user={user}
                getUserDisplayName={getUserDisplayName}
                handleLogout={handleLogout}
              />

              {/* Theme toggle */}
              <div className="transition-transform duration-300 hover:scale-110">
                <ThemeToggle />
              </div>
            </div>

            {/* Mobile: Theme toggle and menu button */}
            <div className="flex md:hidden items-center space-x-2">
              <div className="transition-transform duration-300 hover:scale-110">
                <ThemeToggle />
              </div>

              {isLoggedIn && (
                <Link to="/cart" className="p-2 rounded-full hover:bg-primary/10 active:bg-primary/20 transition-all duration-300">
                  <div className="relative">
                    <svg
                      className="h-5 w-5 text-primary"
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
                </Link>
              )}
              {isLoggedIn ? (
                <Link to="/account" className="p-2 rounded-full hover:bg-primary/10 active:bg-primary/20 transition-all duration-300">
                  {user && (user.profilePicture || user.profileImage) ? (
                    <div className="h-5 w-5 rounded-full overflow-hidden border border-primary/20">
                      <img
                        src={user.profilePicture || user.profileImage || "/placeholder.svg"}
                        alt={getUserDisplayName()}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="h-5 w-5 rounded-full overflow-hidden bg-blue-500 flex items-center justify-center text-white text-xs font-bold">
                      {getUserDisplayName().charAt(0)}
                    </div>
                  )}
                </Link>
              ) : (
                <Link to="/login" className="p-2 rounded-full hover:bg-primary/10 active:bg-primary/20 transition-all duration-300">
                  <svg
                    className="h-5 w-5 text-primary"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                    />
                  </svg>
                </Link>
              )}
            </div>
          </div>

          {/* Mobile: Categories and Search bar on second line */}
          <div className="md:hidden flex items-center space-x-2 py-2 border-t border-primary/10">
            <motion.button
              onClick={toggleCategories}
              className="flex-shrink-0 flex items-center text-primary hover:text-accent transition-colors duration-300 focus:outline-none"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <svg
                className="h-5 w-5 mr-1"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span className="text-sm font-medium">Categories</span>
            </motion.button>

            <motion.div
              className="relative flex-grow"
              whileTap={{ scale: 0.98 }}
            >
              <button
                onClick={openFullScreenSearch}
                className="w-full flex items-center gap-3 h-10 px-4 rounded-xl bg-primary/10 border-2 border-primary/20 hover:border-accent/40 hover:bg-primary/15 transition-all duration-200 cursor-pointer"
              >
                <svg
                  className="h-5 w-5 text-accent"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <span className="text-sm text-primary font-medium flex-grow text-left">Search products...</span>
              </button>
            </motion.div>
          </div>

          {/* Full Screen Mobile Search Overlay */}
          <MobileSearchOverlay
            isFullScreenSearchActive={isFullScreenSearchActive}
            closeFullScreenSearch={closeFullScreenSearch}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            handleSearch={handleSearch}
            fullScreenSearchRef={fullScreenSearchRef}
            setShowSuggestions={setShowSuggestions}
            searchCategory={searchCategory}
            handleCategoryChange={handleCategoryChange}
            theme={theme}
          />

          {/* Navigation links row underneath the search bar - only on desktop */}
          <div className="hidden md:flex justify-start py-2 border-t border-primary/10">
            <div className="flex space-x-8">
              <motion.button
                onClick={() => {
                  toggleCategories()
                  if (!isCategoriesOpen) {
                    setSelectedCategory(searchCategories[0]?.name || null)
                  }
                }}
                className="flex items-center text-primary hover:text-accent transition-colors duration-300 focus:outline-none border-transparent border-b-2 hover:border-primary"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <svg
                  className="h-5 w-5 mr-1"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span className="font-medium">Categories</span>
              </motion.button>

              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="border-transparent text-primary hover-accent inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-all duration-300 ease-in-out hover:border-primary"
                >
                  {item.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile menu with animation - only for tablet */}
        <div
          className={`transition-all duration-300 ease-in-out transform ${
            isOpen ? "opacity-100 max-h-96" : "opacity-0 max-h-0 overflow-hidden"
          } hidden md:block lg:hidden`}
          id="mobile-menu"
        >
          <div className="pt-2 pb-3 space-y-1">
            {navItems.map((item, index) => (
              <a
                key={item.name}
                href={item.href}
                style={{ transitionDelay: `${index * 50}ms` }}
                className={`text-primary hover-accent block px-3 py-2 text-base font-medium transform transition-all duration-300 ${
                  isOpen ? "translate-x-0 opacity-100" : "translate-x-8 opacity-0"
                }`}
              >
                {item.name}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </>
  )
}
