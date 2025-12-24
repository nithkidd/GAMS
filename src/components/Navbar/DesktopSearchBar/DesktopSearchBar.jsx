"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Search, X, Clock, TrendingUp } from "lucide-react"

const recentSearches = ["Gaming Laptops", "RTX 4090", "Mechanical Keyboards", "Ultrawide Monitors", "SSD 2TB"]

export default function DesktopSearchBar({
  searchTerm,
  setSearchTerm,
  handleSearch,
  isSearchFocused,
  setIsSearchFocused,
  showSuggestions,
  setShowSuggestions,
  searchInputRef,
  desktopSearchContainerRef,
  theme,
}) {
  const filteredSuggestions = recentSearches.filter((item) => item.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="hidden md:flex flex-grow mx-6 max-w-2xl">
      <div id="desktopSearchContainer" ref={desktopSearchContainerRef} className="relative w-full">
        {/* Main Search Container */}
        <motion.div
          className="relative"
          animate={{
            scale: isSearchFocused ? 1.01 : 1,
          }}
          transition={{ duration: 0.2 }}
        >
          <div className="relative group">
            {/* Search Icon */}
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search
                className={`h-5 w-5 transition-colors duration-200 ${
                  isSearchFocused ? "text-accent" : "text-primary/50"
                }`}
              />
            </div>

            {/* Input Field */}
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search for products, categories, or brands..."
              className={`w-full h-11 pl-12 pr-12 rounded-lg border-2 transition-all duration-200
                bg-primary/5 text-primary placeholder:text-primary/40
                ${
                  isSearchFocused
                    ? "border-accent shadow-lg shadow-accent/10"
                    : "border-transparent hover:border-primary/20"
                }
                focus:outline-none`}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                if (e.target.value) {
                  setShowSuggestions(true)
                }
              }}
              onFocus={() => {
                setIsSearchFocused(true)
                if (searchTerm) {
                  setShowSuggestions(true)
                }
              }}
              onBlur={() => {
                setIsSearchFocused(false)
                setTimeout(() => {
                  if (!desktopSearchContainerRef.current?.contains(document.activeElement)) {
                    setShowSuggestions(false)
                  }
                }, 200)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchTerm.trim()) {
                  handleSearch()
                  setShowSuggestions(false)
                }
              }}
            />

            {/* Clear Button */}
            <AnimatePresence>
              {searchTerm && (
                <motion.button
                  className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  onClick={() => {
                    setSearchTerm("")
                    searchInputRef.current?.focus()
                  }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="h-4 w-4 text-primary/60 hover:text-primary transition-colors duration-200" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Search Suggestions Dropdown */}
        <AnimatePresence>
          {showSuggestions && (searchTerm || recentSearches.length > 0) && (
            <motion.div
              className="absolute left-0 right-0 mt-2 bg-nav rounded-xl shadow-2xl border border-primary/10 z-50 overflow-hidden backdrop-blur-xl"
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {/* Header */}
              <div className="px-4 py-3 bg-primary/5 border-b border-primary/10">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
                    {searchTerm ? (
                      <>
                        <TrendingUp className="h-4 w-4" />
                        Suggestions
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4" />
                        Recent Searches
                      </>
                    )}
                  </h3>
                  {!searchTerm && (
                    <button
                      className="text-xs text-primary/60 hover:text-accent transition-colors duration-200 font-medium"
                      onClick={() => setShowSuggestions(false)}
                    >
                      Clear All
                    </button>
                  )}
                </div>
              </div>

              {/* Suggestions List */}
              <div className="max-h-80 overflow-y-auto">
                {searchTerm && filteredSuggestions.length > 0 ? (
                  <div className="p-2">
                    {filteredSuggestions.map((suggestion, index) => (
                      <motion.div
                        key={index}
                        className="px-3 py-2.5 hover:bg-accent/10 rounded-lg cursor-pointer transition-colors duration-200 group"
                        onClick={() => {
                          setSearchTerm(suggestion)
                          handleSearch()
                          setShowSuggestions(false)
                        }}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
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
                ) : searchTerm ? (
                  <div className="px-4 py-8 text-center">
                    <Search className="h-8 w-8 text-primary/20 mx-auto mb-2" />
                    <p className="text-primary/60 text-sm">No matching results</p>
                  </div>
                ) : (
                  <div className="p-2">
                    {recentSearches.map((search, index) => (
                      <motion.div
                        key={index}
                        className="px-3 py-2.5 hover:bg-accent/10 rounded-lg cursor-pointer transition-colors duration-200 group"
                        onClick={() => {
                          setSearchTerm(search)
                          handleSearch()
                          setShowSuggestions(false)
                        }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Clock className="h-4 w-4 text-primary/30 group-hover:text-accent transition-colors" />
                            <span className="text-primary group-hover:text-accent transition-colors font-medium">
                              {search}
                            </span>
                          </div>
                          <button
                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-primary/10 text-primary/40 hover:text-primary/70 transition-all duration-200"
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
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
