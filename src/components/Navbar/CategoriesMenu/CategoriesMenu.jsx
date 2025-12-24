"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Link } from "react-router-dom"
import { ChevronDown, ChevronRight, X, Grid3x3, TrendingUp } from "lucide-react"

export default function CategoriesMenu({
  isCategoriesOpen,
  toggleCategories,
  searchCategories,
  selectedCategory,
  setSelectedCategory,
  expandedMobileCategories,
  toggleMobileCategory,
  isMobile,
}) {
  return (
    <AnimatePresence>
      {isCategoriesOpen && (
        <motion.div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 overflow-y-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={toggleCategories}
        >
          <motion.div
            className="min-h-screen bg-nav"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-accent/10">
                    <Grid3x3 className="h-6 w-6 text-accent" />
                  </div>
                  <h2 className="text-3xl font-bold text-primary">All Categories</h2>
                </div>
                <motion.button
                  onClick={toggleCategories}
                  className="p-2.5 rounded-full hover:bg-primary/10 text-primary transition-colors"
                  aria-label="Close categories menu"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="h-6 w-6" />
                </motion.button>
              </div>

              {/* Desktop Categories Layout */}
              <div className="hidden md:grid md:grid-cols-5 gap-6">
                {/* Categories Navigation - Left Side */}
                <div className="md:col-span-1">
                  <div className="sticky top-6 space-y-2">
                    {searchCategories.map((category, index) => (
                      <motion.div
                        key={category.name}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                      >
                        <button
                          onClick={() => setSelectedCategory(category.name)}
                          className={`w-full text-left px-4 py-3 rounded-xl font-semibold transition-all duration-200 ${
                            selectedCategory === category.name
                              ? "bg-accent text-white shadow-lg shadow-accent/20"
                              : "text-primary hover:bg-primary/10 hover:translate-x-1"
                          }`}
                        >
                          {category.name}
                        </button>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Subcategories - Right Side */}
                <div className="md:col-span-4">
                  <AnimatePresence mode="wait">
                    {searchCategories.map((category) =>
                      selectedCategory === category.name ? (
                        <motion.div
                          key={category.name}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="mb-6">
                            <h3 className="text-2xl font-bold text-primary mb-2">{category.name}</h3>
                            <p className="text-primary/60">Browse our collection of {category.name.toLowerCase()}</p>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {category.subcategories.map((subcategory, subIndex) => (
                              <motion.div
                                key={subcategory.name}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.3,
                                  delay: subIndex * 0.05,
                                }}
                              >
                                <Link
                                  to={subcategory.href}
                                  className="block p-4 rounded-xl bg-primary/5 hover:bg-accent/10 border border-transparent hover:border-accent/20 transition-all duration-200 group"
                                  onClick={toggleCategories}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-primary font-medium group-hover:text-accent transition-colors">
                                      {subcategory.name}
                                    </span>
                                    <ChevronRight className="h-4 w-4 text-primary/40 group-hover:text-accent group-hover:translate-x-1 transition-all" />
                                  </div>
                                </Link>
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>
                      ) : null
                    )}
                  </AnimatePresence>

                  {/* Default view when no category is selected */}
                  {!selectedCategory && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      className="text-center py-20"
                    >
                      <Grid3x3 className="h-16 w-16 text-primary/20 mx-auto mb-4" />
                      <p className="text-primary/70 text-lg">Select a category to explore products</p>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Mobile Categories Layout - Accordion Style */}
              <div className="md:hidden space-y-3">
                {searchCategories.map((category, index) => (
                  <motion.div
                    key={category.name}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="rounded-xl overflow-hidden border border-primary/10 bg-primary/5"
                  >
                    <button
                      onClick={() => toggleMobileCategory(category.name)}
                      className={`w-full flex justify-between items-center p-4 text-left font-semibold text-primary transition-colors ${
                        expandedMobileCategories[category.name] ? "bg-accent/10" : "hover:bg-primary/10"
                      }`}
                    >
                      <span className="text-lg">{category.name}</span>
                      <motion.div
                        animate={{
                          rotate: expandedMobileCategories[category.name] ? 180 : 0,
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className="h-5 w-5 text-primary/70" />
                      </motion.div>
                    </button>

                    <AnimatePresence>
                      {expandedMobileCategories[category.name] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="p-3 space-y-2 bg-nav">
                            {category.subcategories.map((subcategory) => (
                              <Link
                                key={subcategory.name}
                                to={subcategory.href}
                                className="block py-3 px-4 rounded-lg text-primary/80 hover:text-primary hover:bg-accent/10 transition-all duration-200 group"
                                onClick={toggleCategories}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <ChevronRight className="h-4 w-4 text-primary/40 group-hover:text-accent transition-colors" />
                                    <span className="font-medium">{subcategory.name}</span>
                                  </div>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>

              {/* Popular Searches Section */}
              <motion.div
                className="mt-10 pt-8 border-t border-primary/10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="h-5 w-5 text-accent" />
                  <h3 className="text-xl font-bold text-primary">Trending Searches</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    "Gaming Laptops",
                    "Mechanical Keyboards",
                    "Wireless Mice",
                    "4K Monitors",
                    "RTX Graphics Cards",
                    "SSD Storage",
                    "Bluetooth Headphones",
                    "Ergonomic Chairs",
                  ].map((tag, index) => (
                    <motion.a
                      key={tag}
                      href={`/search?q=${encodeURIComponent(tag)}`}
                      className="px-4 py-2 bg-accent/10 hover:bg-accent/20 text-primary rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95 border border-accent/20"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2, delay: 0.3 + index * 0.05 }}
                      onClick={toggleCategories}
                    >
                      {tag}
                    </motion.a>
                  ))}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
