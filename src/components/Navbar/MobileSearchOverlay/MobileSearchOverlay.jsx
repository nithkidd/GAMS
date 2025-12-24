"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Search, X, Clock, TrendingUp, Sparkles } from "lucide-react"

const recentSearches = ["Gaming Laptops", "RTX 4090", "Mechanical Keyboards", "Ultrawide Monitors", "SSD 2TB"]
const popularSearches = ["Gaming Laptops", "RTX 4090", "Mechanical Keyboards", "SSD", "Monitors"]

export default function MobileSearchOverlay({
  isFullScreenSearchActive,
  closeFullScreenSearch,
  searchTerm,
  setSearchTerm,
  handleSearch,
  fullScreenSearchRef,
  setShowSuggestions,
  searchCategory,
  handleCategoryChange,
  theme,
}) {
  const filteredSuggestions = recentSearches.filter((item) => item.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <AnimatePresence>
      {isFullScreenSearchActive && (
        <motion.div
          className="fixed inset-0 z-50 md:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeFullScreenSearch}
          />

          {/* Search Panel */}
          <motion.div
            className="absolute inset-0 bg-nav"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-primary/10">
                <h2 className="text-xl font-bold text-primary flex items-center gap-2">
                  <Search className="h-5 w-5 text-accent" />
                  Search
                </h2>
                <motion.button
                  onClick={closeFullScreenSearch}
                  className="p-2 rounded-full hover:bg-primary/10 text-primary"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <X className="h-5 w-5" />
                </motion.button>
              </div>

              {/* Search Input */}
              <div className="p-4 border-b border-primary/10">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-primary/40" />
                  </div>
                  <input
                    ref={fullScreenSearchRef}
                    type="text"
                    placeholder="Search products, categories, brands..."
                    className="w-full h-12 pl-12 pr-12 rounded-xl border-2 border-primary/10
                      bg-primary/5 text-primary placeholder:text-primary/40
                      focus:outline-none focus:border-accent focus:bg-primary/10
                      transition-all duration-200"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value)
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && searchTerm.trim()) {
                        handleSearch()
                        closeFullScreenSearch()
                      }
                    }}
                  />
                  <AnimatePresence>
                    {searchTerm && (
                      <motion.button
                        className="absolute inset-y-0 right-0 pr-4 flex items-center"
                        onClick={() => {
                          setSearchTerm("")
                          fullScreenSearchRef.current?.focus()
                        }}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                      >
                        <X className="h-4 w-4 text-primary/60" />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>

                {/* Search Button */}
                <motion.button
                  className={`w-full mt-3 h-11 rounded-xl flex items-center justify-center gap-2 font-semibold
                    transition-all duration-200 ${
                      searchTerm.trim()
                        ? theme === "dark"
                          ? "bg-white text-black hover:bg-white/90"
                          : "bg-black text-white hover:bg-black/90"
                        : "bg-primary/10 text-primary/40 cursor-not-allowed"
                    }`}
                  onClick={() => {
                    if (searchTerm.trim()) {
                      handleSearch()
                      closeFullScreenSearch()
                    }
                  }}
                  whileHover={searchTerm.trim() ? { scale: 1.02 } : {}}
                  whileTap={searchTerm.trim() ? { scale: 0.98 } : {}}
                  disabled={!searchTerm.trim()}
                >
                  <Search className="h-5 w-5" />
                  Search
                </motion.button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {/* Search Suggestions */}
                {searchTerm && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <TrendingUp className="h-4 w-4 text-accent" />
                      <h3 className="text-sm font-semibold text-primary">Suggestions</h3>
                    </div>
                    {filteredSuggestions.length > 0 ? (
                      <div className="space-y-1">
                        {filteredSuggestions.map((suggestion, index) => (
                          <motion.div
                            key={index}
                            className="p-3 hover:bg-accent/10 rounded-lg cursor-pointer transition-colors group"
                            onClick={() => {
                              setSearchTerm(suggestion)
                              handleSearch()
                              closeFullScreenSearch()
                            }}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <div className="flex items-center gap-3">
                              <Search className="h-4 w-4 text-primary/30 group-hover:text-accent transition-colors" />
                              <span className="text-primary group-hover:text-accent transition-colors font-medium">
                                {suggestion}
                              </span>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-8 text-center">
                        <Search className="h-12 w-12 text-primary/20 mx-auto mb-2" />
                        <p className="text-primary/60 text-sm">No matching results</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Recent Searches */}
                {!searchTerm && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-accent" />
                        <h3 className="text-sm font-semibold text-primary">Recent Searches</h3>
                      </div>
                      <button className="text-xs text-primary/60 hover:text-accent transition-colors font-medium">
                        Clear
                      </button>
                    </div>
                    <div className="space-y-1">
                      {recentSearches.map((search, index) => (
                        <motion.div
                          key={index}
                          className="p-3 hover:bg-accent/10 rounded-lg cursor-pointer transition-colors group"
                          onClick={() => {
                            setSearchTerm(search)
                            handleSearch()
                            closeFullScreenSearch()
                          }}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Clock className="h-4 w-4 text-primary/30 group-hover:text-accent transition-colors" />
                              <span className="text-primary group-hover:text-accent transition-colors font-medium">
                                {search}
                              </span>
                            </div>
                            <button
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-primary/10 text-primary/40"
                              onClick={(e) => {
                                e.stopPropagation()
                              }}
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* Popular Searches */}
                {!searchTerm && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.1 }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="h-4 w-4 text-accent" />
                      <h3 className="text-sm font-semibold text-primary">Popular Searches</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {popularSearches.map((tag, index) => (
                        <motion.button
                          key={tag}
                          className="px-4 py-2 bg-accent/10 hover:bg-accent/20 text-primary rounded-full text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => {
                            setSearchTerm(tag)
                            handleSearch()
                            closeFullScreenSearch()
                          }}
                        >
                          {tag}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
