"use client"
import { useProducts } from "../hooks/useProducts"
import ProductGrid from "./ProductGrid"

const Section = () => {
  // Fetch different types of products from Supabase
  const { products: preOrderProducts, loading: preOrderLoading } = useProducts({ preOrder: true, limit: 8 })
  const { products: hotSaleProducts, loading: hotSaleLoading } = useProducts({ hotSale: true, limit: 8 })
  const { products: featuredProducts, loading: featuredLoading } = useProducts({ featured: true, limit: 8 })

  return (
    <>
      {/* Pre-order */}
      {preOrderLoading ? (
        <div className="bg-bg-primary py-16 text-center">
          <p className="text-primary">Loading pre-order products...</p>
        </div>
      ) : (
        <ProductGrid title="Pre-Order Now" products={preOrderProducts} bgClass="bg-bg-primary" />
      )}

      {/* Hot Sale */}
      {hotSaleLoading ? (
        <div className="bg-bg-secondary py-16 text-center">
          <p className="text-primary">Loading hot sale products...</p>
        </div>
      ) : (
        <ProductGrid title="Hot Sales" products={hotSaleProducts} bgClass="bg-bg-secondary" />
      )}

      {/* FEATURED */}
      {featuredLoading ? (
        <div className="bg-bg-primary py-16 text-center">
          <p className="text-primary">Loading featured products...</p>
        </div>
      ) : (
        <ProductGrid title="Featured Products" products={featuredProducts} bgClass="bg-bg-primary" />
      )}
    </>
  )
}

export default Section

