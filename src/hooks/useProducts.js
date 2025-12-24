import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

/**
 * Hook to fetch products from Supabase database
 * @param {Object} options - Filter options
 * @param {number} options.categoryId - Filter by category ID
 * @param {number} options.subcategoryId - Filter by subcategory ID
 * @param {boolean} options.featured - Filter by featured products
 * @param {boolean} options.hotSale - Filter by hot sale products
 * @param {boolean} options.preOrder - Filter by pre-order products
 * @param {number} options.limit - Limit number of results
 */
export const useProducts = (options = {}) => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchProducts()
  }, [
    options.categoryId,
    options.subcategoryId,
    options.featured,
    options.hotSale,
    options.preOrder,
    options.limit
  ])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)

      // Start building the query
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_active', true) // Only fetch active products

      // Apply filters
      if (options.categoryId) {
        query = query.eq('category_id', options.categoryId)
      }
      if (options.subcategoryId) {
        query = query.eq('subcategory_id', options.subcategoryId)
      }
      if (options.featured !== undefined) {
        query = query.eq('featured', options.featured)
      }
      if (options.hotSale !== undefined) {
        query = query.eq('hot_sale', options.hotSale)
      }
      if (options.preOrder !== undefined) {
        query = query.eq('pre_order', options.preOrder)
      }
      if (options.limit) {
        query = query.limit(options.limit)
      }

      // Execute query
      const { data, error: fetchError } = await query.order('created_at', { ascending: false })

      if (fetchError) throw fetchError

      setProducts(data || [])
    } catch (err) {
      console.error('Error fetching products:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { products, loading, error, refetch: fetchProducts }
}

/**
 * Hook to fetch a single product by ID
 */
export const useProduct = (productId) => {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (productId) {
      fetchProduct()
    }
  }, [productId])

  const fetchProduct = async () => {
    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .eq('is_active', true)
        .single()

      if (fetchError) throw fetchError

      setProduct(data)
    } catch (err) {
      console.error('Error fetching product:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { product, loading, error, refetch: fetchProduct }
}

/**
 * Hook to fetch categories with their subcategories
 */
export const useCategories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch categories with subcategories in a single query
      const { data, error: fetchError } = await supabase
        .from('categories')
        .select(`
          id,
          name,
          slug,
          display_order,
          subcategories (
            id,
            name,
            slug
          )
        `)
        .order('display_order', { ascending: true })

      if (fetchError) throw fetchError

      // Transform data to match the expected format for ShopCategories
      const transformedCategories = (data || []).map(category => ({
        name: category.name,
        subcategories: (category.subcategories || []).map(sub => ({
          name: sub.name,
          href: `/category/${sub.slug}`
        }))
      }))

      setCategories(transformedCategories)
    } catch (err) {
      console.error('Error fetching categories:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return { categories, loading, error, refetch: fetchCategories }
}
