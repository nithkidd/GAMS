# Supabase Integration Guide for COPPSERIES E-Commerce

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Phase 1: Setup & Authentication](#phase-1-setup--authentication)
4. [Phase 2: Product Catalog](#phase-2-product-catalog)
5. [Phase 3: Cart Persistence](#phase-3-cart-persistence)
6. [Phase 4: Order Management](#phase-4-order-management)
7. [Phase 5: Deployment](#phase-5-deployment)
8. [Troubleshooting](#troubleshooting)
9. [Security Considerations](#security-considerations)

## Overview

This guide provides step-by-step instructions for transforming your static COPPSERIES e-commerce site into a fully functional platform with:
- Persistent data storage using Supabase PostgreSQL
- Secure authentication with Supabase Auth
- Real-time cart synchronization
- Order management system
- Image storage with Supabase Storage

### Current Issues This Solves:
- ❌ Mock authentication (insecure)
- ❌ Data lost on browser clear (localStorage only)
- ❌ No cross-device synchronization
- ❌ External image dependencies
- ❌ No inventory tracking
- ❌ No real order management

## Prerequisites

### Required Accounts
1. **Supabase Account**: Sign up at [supabase.com](https://supabase.com)
2. **Vercel Account**: For deployment (you already have this)

### Development Environment
```bash
# Ensure you have Node.js 18+ installed
node --version

# Your current project structure should be intact
cd /home/long/Desktop/e-commerce/coppseries
```

---

## Phase 1: Setup & Authentication

### Step 1.1: Create Supabase Project

1. **Go to [app.supabase.com](https://app.supabase.com)**
2. **Create New Project**:
   - Project name: `coppseries`
   - Database password: (save this securely)
   - Region: Choose closest to your users
   - Plan: Free tier is sufficient to start

3. **Get Your API Keys**:
   ```
   Settings → API → Copy:
   - Project URL: https://[YOUR-PROJECT-REF].supabase.co
   - Anon/Public Key: eyJhbGciOiJS...
   - Service Role Key: eyJhbGciOiJS... (keep secret!)
   ```

### Step 1.2: Install Dependencies

```bash
# Install Supabase client library
npm install @supabase/supabase-js

# Optional: Install Supabase Auth UI components
npm install @supabase/auth-ui-react @supabase/auth-ui-shared

# For better data fetching (recommended)
npm install swr
```

### Step 1.3: Environment Configuration

Create `.env.local` file in project root:
```env
# Supabase Configuration
VITE_SUPABASE_URL=https://[YOUR-PROJECT-REF].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJS...your-anon-key
# Never commit this file to Git!
```

Update `.gitignore`:
```gitignore
# Environment variables
.env.local
.env
```

### Step 1.4: Create Supabase Client

Create `src/lib/supabaseClient.js`:
```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    storageKey: 'coppseries-auth',
    storage: window.localStorage,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})
```

### Step 1.5: Database Schema Setup

Go to Supabase Dashboard → SQL Editor and run these migrations:

**Migration 1: User Profiles**
```sql
-- Create user profiles table
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id)
  VALUES (new.id);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Migration 2: Categories & Products**
```sql
-- Categories table
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Subcategories table
CREATE TABLE subcategories (
  id SERIAL PRIMARY KEY,
  category_id INT REFERENCES categories(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(category_id, slug)
);

-- Products table
CREATE TABLE products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category_id INT REFERENCES categories(id),
  subcategory_id INT REFERENCES subcategories(id),
  image_url TEXT,
  stock_quantity INT DEFAULT 0,
  sku TEXT UNIQUE,
  specifications JSONB,
  featured BOOLEAN DEFAULT FALSE,
  pre_order BOOLEAN DEFAULT FALSE,
  hot_sale BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE subcategories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Public read access for products and categories
CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT
  USING (true);

CREATE POLICY "Anyone can view subcategories"
  ON subcategories FOR SELECT
  USING (true);

CREATE POLICY "Anyone can view products"
  ON products FOR SELECT
  USING (true);

-- Create indexes for performance
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_subcategory ON products(subcategory_id);
CREATE INDEX idx_products_featured ON products(featured) WHERE featured = true;
CREATE INDEX idx_products_hot_sale ON products(hot_sale) WHERE hot_sale = true;
CREATE INDEX idx_products_pre_order ON products(pre_order) WHERE pre_order = true;
```

**Migration 3: Cart System**
```sql
-- Cart items table (user-specific)
CREATE TABLE cart_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- Enable RLS
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Cart policies
CREATE POLICY "Users can view own cart"
  ON cart_items FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can add to own cart"
  ON cart_items FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own cart"
  ON cart_items FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete from own cart"
  ON cart_items FOR DELETE
  USING (auth.uid() = user_id);

-- Create view for cart with product details
CREATE VIEW cart_with_products AS
SELECT
  ci.id,
  ci.user_id,
  ci.product_id,
  ci.quantity,
  p.name,
  p.price,
  p.image_url,
  p.stock_quantity,
  (ci.quantity * p.price) as total
FROM cart_items ci
JOIN products p ON ci.product_id = p.id;
```

**Migration 4: Orders System**
```sql
-- Orders table
CREATE TABLE orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  order_number TEXT UNIQUE NOT NULL,
  status TEXT DEFAULT 'processing',
  subtotal DECIMAL(10,2) NOT NULL,
  tax DECIMAL(10,2) DEFAULT 0,
  shipping DECIMAL(10,2) DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  shipping_address JSONB,
  payment_method TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order items table
CREATE TABLE order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE SET NULL,
  quantity INT NOT NULL,
  price_at_purchase DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- Order policies
CREATE POLICY "Users can view own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create orders"
  ON orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own order items"
  ON order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- Function to generate order numbers
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TEXT AS $$
DECLARE
  new_number TEXT;
BEGIN
  -- Generate format: ORD-YYYYMMDD-XXXXX
  new_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' ||
                LPAD(FLOOR(RANDOM() * 100000)::TEXT, 5, '0');
  RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate order number
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := generate_order_number();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number_trigger
  BEFORE INSERT ON orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL)
  EXECUTE FUNCTION set_order_number();
```

### Step 1.6: Replace AuthContext with Supabase Auth

Create `src/contexts/SupabaseAuthContext.jsx`:
```javascript
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext({})

export const useAuth = () => useContext(AuthContext)

export const SupabaseAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchProfile(session.user.id)
      }
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) throw error
      setProfile(data)
    } catch (error) {
      console.error('Error fetching profile:', error)
    }
  }

  const signUp = async ({ email, password, firstName, lastName }) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          }
        }
      })

      if (error) throw error

      // Update profile with additional info
      if (data.user) {
        await supabase
          .from('user_profiles')
          .update({
            first_name: firstName,
            last_name: lastName
          })
          .eq('id', data.user.id)
      }

      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const signIn = async ({ email, password }) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      setProfile(null)
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const resetPassword = async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      return { error: null }
    } catch (error) {
      return { error }
    }
  }

  const updateProfile = async (updates) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .update(updates)
        .eq('id', user.id)
        .single()

      if (error) throw error
      setProfile(data)
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const value = {
    user,
    profile,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
```

### Step 1.7: Update Login Component

Replace `src/components/auth/login.jsx`:
```javascript
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/SupabaseAuthContext'
import logo from '/CS-logo-removebg-preview.png'

export default function Login() {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { error } = await signIn({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      navigate('/')
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-md space-y-8 p-8">
        <div className="text-center">
          <img src={logo} alt="Logo" className="mx-auto h-24 w-auto" />
          <h2 className="mt-6 text-3xl font-bold">Sign in to your account</h2>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          {error && (
            <div className="rounded-md bg-red-50 p-4 text-red-800">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border p-2"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="mt-1 block w-full rounded-md border p-2"
                disabled={loading}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Link to="/forget-password" className="text-sm text-blue-600 hover:text-blue-500">
              Forgot your password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          <div className="text-center text-sm">
            Don't have an account?{' '}
            <Link to="/signup" className="text-blue-600 hover:text-blue-500">
              Sign up
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
```

---

## Phase 2: Product Catalog

### Step 2.1: Seed Initial Data

Create `supabase/seed.sql`:
```sql
-- Seed Categories
INSERT INTO categories (name, slug, display_order) VALUES
  ('Computers', 'computers', 1),
  ('Computer Peripherals', 'peripherals', 2),
  ('Components', 'components', 3),
  ('Networking', 'networking', 4),
  ('Gaming', 'gaming', 5),
  ('Accessories', 'accessories', 6);

-- Seed Subcategories
INSERT INTO subcategories (category_id, name, slug, display_order)
SELECT c.id, s.name, s.slug, s.ord
FROM categories c
JOIN (VALUES
  -- Computers
  ('Computers', 'Laptops', 'laptops', 1),
  ('Computers', 'Desktops', 'desktops', 2),
  ('Computers', 'All-in-Ones', 'all-in-ones', 3),
  ('Computers', 'Gaming PCs', 'gaming-pcs', 4),
  ('Computers', 'Workstations', 'workstations', 5),
  -- Computer Peripherals
  ('Computer Peripherals', 'Monitors', 'monitors', 1),
  ('Computer Peripherals', 'Keyboards', 'keyboards', 2),
  ('Computer Peripherals', 'Mice', 'mice', 3),
  ('Computer Peripherals', 'Headsets', 'headsets', 4),
  ('Computer Peripherals', 'Webcams', 'webcams', 5),
  ('Computer Peripherals', 'Speakers', 'speakers', 6),
  -- Add more subcategories...
) AS s(cat_name, name, slug, ord) ON c.name = s.cat_name;

-- Seed Gaming Mice Products (from MouseSection.js)
INSERT INTO products (
  name, description, price, category_id, subcategory_id,
  image_url, stock_quantity, sku, specifications, featured, hot_sale
)
SELECT
  p.name,
  p.description,
  CAST(REPLACE(REPLACE(p.price, '$', ''), ',', '') AS DECIMAL(10,2)),
  c.id,
  s.id,
  p.image_url,
  50, -- Default stock
  'SKU-' || LPAD(ROW_NUMBER() OVER ()::TEXT, 5, '0'),
  p.specs::JSONB,
  (ROW_NUMBER() OVER () <= 3), -- First 3 as featured
  (ROW_NUMBER() OVER () BETWEEN 4 AND 6) -- Next 3 as hot sale
FROM categories c
JOIN subcategories s ON s.category_id = c.id AND s.slug = 'mice'
CROSS JOIN (VALUES
  ('ASUS ROG Keris', 'High-performance gaming mouse', '$99.99',
   'https://example.com/asus-rog-keris.jpg',
   '{"dpi": "16000", "buttons": "6", "weight": "62g"}'),
  ('ASUS ROG Gladius III', 'Ergonomic gaming mouse', '$89.99',
   'https://example.com/asus-gladius.jpg',
   '{"dpi": "19000", "buttons": "6", "weight": "89g"}'),
  -- Add all 11 mice...
) AS p(name, description, price, image_url, specs);
```

### Step 2.2: Create Products Hook

Create `src/hooks/useProducts.js`:
```javascript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

export const useProducts = ({ category = null, featured = null, limit = null }) => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchProducts()
  }, [category, featured, limit])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      let query = supabase.from('products').select('*')

      if (category) {
        query = query.eq('category_id', category)
      }
      if (featured !== null) {
        query = query.eq('featured', featured)
      }
      if (limit) {
        query = query.limit(limit)
      }

      const { data, error } = await query

      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return { products, loading, error, refetch: fetchProducts }
}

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
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single()

      if (error) throw error
      setProduct(data)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return { product, loading, error }
}
```

### Step 2.3: Update Section Component

Update `src/components/section.jsx`:
```javascript
import { Link } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'

export default function Section() {
  const { products: hotSales, loading: hotLoading } = useProducts({
    hot_sale: true,
    limit: 4
  })

  const { products: featured, loading: featuredLoading } = useProducts({
    featured: true,
    limit: 4
  })

  const { products: preOrders, loading: preOrderLoading } = useProducts({
    pre_order: true,
    limit: 4
  })

  const ProductCard = ({ product }) => (
    <Link to={`/product/${product.id}`} className="group">
      <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-lg bg-gray-200">
        <img
          src={product.image_url}
          alt={product.name}
          className="h-full w-full object-cover object-center group-hover:opacity-75"
        />
      </div>
      <h3 className="mt-4 text-sm text-gray-700">{product.name}</h3>
      <p className="mt-1 text-lg font-medium text-gray-900">
        ${product.price}
      </p>
    </Link>
  )

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Pre-order Section */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Pre-order</h2>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {preOrderLoading ? (
              <div>Loading...</div>
            ) : (
              preOrders.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </div>

        {/* Hot Sales Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900">Hot Sales</h2>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {hotLoading ? (
              <div>Loading...</div>
            ) : (
              hotSales.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </div>

        {/* Featured Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
          <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {featuredLoading ? (
              <div>Loading...</div>
            ) : (
              featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
```

### Step 2.4: Setup Supabase Storage for Images

1. **Create Storage Bucket** in Supabase Dashboard:
   ```
   Storage → New Bucket → Name: "product-images"
   → Public bucket: ✓ (for public access)
   ```

2. **Create upload utility** `src/utils/storage.js`:
```javascript
import { supabase } from '../lib/supabaseClient'

export const uploadProductImage = async (file, productId) => {
  try {
    const fileExt = file.name.split('.').pop()
    const fileName = `${productId}-${Date.now()}.${fileExt}`
    const filePath = `products/${fileName}`

    const { data, error } = await supabase.storage
      .from('product-images')
      .upload(filePath, file)

    if (error) throw error

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath)

    return publicUrl
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error
  }
}

export const uploadUserAvatar = async (file, userId) => {
  try {
    const fileExt = file.name.split('.').pop()
    const fileName = `${userId}-${Date.now()}.${fileExt}`
    const filePath = `avatars/${fileName}`

    const { data, error } = await supabase.storage
      .from('user-avatars')
      .upload(filePath, file)

    if (error) throw error

    const { data: { publicUrl } } = supabase.storage
      .from('user-avatars')
      .getPublicUrl(filePath)

    return publicUrl
  } catch (error) {
    console.error('Error uploading avatar:', error)
    throw error
  }
}
```

---

## Phase 3: Cart Persistence

### Step 3.1: Create Cart Hook

Create `src/hooks/useCart.js`:
```javascript
import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/SupabaseAuthContext'

export const useCart = () => {
  const { user } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (user) {
      fetchCart()
      subscribeToCartChanges()
    } else {
      // Load guest cart from localStorage
      const guestCart = localStorage.getItem('guest_cart')
      setCartItems(guestCart ? JSON.parse(guestCart) : [])
      setLoading(false)
    }
  }, [user])

  const fetchCart = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('cart_with_products')
        .select('*')
        .eq('user_id', user.id)

      if (error) throw error
      setCartItems(data || [])

      // Merge guest cart if exists
      const guestCart = localStorage.getItem('guest_cart')
      if (guestCart) {
        const guestItems = JSON.parse(guestCart)
        for (const item of guestItems) {
          await addToCart(item.product_id, item.quantity)
        }
        localStorage.removeItem('guest_cart')
      }
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const subscribeToCartChanges = () => {
    const subscription = supabase
      .channel('cart_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'cart_items',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchCart()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }

  const addToCart = async (productId, quantity = 1) => {
    try {
      if (!user) {
        // Handle guest cart
        const guestCart = localStorage.getItem('guest_cart')
        const items = guestCart ? JSON.parse(guestCart) : []
        const existingItem = items.find(item => item.product_id === productId)

        if (existingItem) {
          existingItem.quantity += quantity
        } else {
          items.push({ product_id: productId, quantity })
        }

        localStorage.setItem('guest_cart', JSON.stringify(items))
        setCartItems(items)
        return { success: true }
      }

      // Check if item exists in cart
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .single()

      if (existing) {
        // Update quantity
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existing.quantity + quantity })
          .eq('id', existing.id)

        if (error) throw error
      } else {
        // Insert new item
        const { error } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id: productId,
            quantity,
          })

        if (error) throw error
      }

      await fetchCart()
      return { success: true }
    } catch (error) {
      console.error('Error adding to cart:', error)
      return { success: false, error: error.message }
    }
  }

  const updateQuantity = async (cartItemId, newQuantity) => {
    try {
      if (!user) {
        // Handle guest cart
        const guestCart = localStorage.getItem('guest_cart')
        const items = guestCart ? JSON.parse(guestCart) : []
        const item = items.find(i => i.product_id === cartItemId)
        if (item) {
          item.quantity = newQuantity
          localStorage.setItem('guest_cart', JSON.stringify(items))
          setCartItems(items)
        }
        return { success: true }
      }

      if (newQuantity <= 0) {
        return removeFromCart(cartItemId)
      }

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', cartItemId)

      if (error) throw error
      await fetchCart()
      return { success: true }
    } catch (error) {
      console.error('Error updating quantity:', error)
      return { success: false, error: error.message }
    }
  }

  const removeFromCart = async (cartItemId) => {
    try {
      if (!user) {
        // Handle guest cart
        const guestCart = localStorage.getItem('guest_cart')
        const items = guestCart ? JSON.parse(guestCart) : []
        const filtered = items.filter(i => i.product_id !== cartItemId)
        localStorage.setItem('guest_cart', JSON.stringify(filtered))
        setCartItems(filtered)
        return { success: true }
      }

      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', cartItemId)

      if (error) throw error
      await fetchCart()
      return { success: true }
    } catch (error) {
      console.error('Error removing from cart:', error)
      return { success: false, error: error.message }
    }
  }

  const clearCart = async () => {
    try {
      if (!user) {
        localStorage.removeItem('guest_cart')
        setCartItems([])
        return { success: true }
      }

      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)

      if (error) throw error
      setCartItems([])
      return { success: true }
    } catch (error) {
      console.error('Error clearing cart:', error)
      return { success: false, error: error.message }
    }
  }

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => {
      return total + (item.price * item.quantity)
    }, 0).toFixed(2)
  }

  const getCartCount = () => {
    return cartItems.reduce((count, item) => count + item.quantity, 0)
  }

  return {
    cartItems,
    loading,
    error,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getTotalPrice,
    getCartCount,
  }
}
```

### Step 3.2: Replace CartContext with Supabase Cart

Update `src/components/context/CartContext.jsx`:
```javascript
import { createContext, useContext } from 'react'
import { useCart as useSupabaseCart } from '../../hooks/useCart'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const cart = useSupabaseCart()

  return (
    <CartContext.Provider value={cart}>
      {children}
    </CartContext.Provider>
  )
}
```

---

## Phase 4: Order Management

### Step 4.1: Create Order Hook

Create `src/hooks/useOrders.js`:
```javascript
import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../contexts/SupabaseAuthContext'

export const useOrders = () => {
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const createOrder = async (orderData) => {
    if (!user) {
      return { success: false, error: 'User must be logged in to place order' }
    }

    try {
      setLoading(true)

      // Start a Supabase transaction
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user.id,
          subtotal: orderData.subtotal,
          tax: orderData.tax,
          shipping: orderData.shipping,
          discount: orderData.discount,
          total: orderData.total,
          shipping_address: orderData.shippingAddress,
          payment_method: orderData.paymentMethod,
          status: 'processing',
        })
        .select()
        .single()

      if (orderError) throw orderError

      // Add order items
      const orderItems = orderData.items.map(item => ({
        order_id: order.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price_at_purchase: item.price,
        total: item.price * item.quantity,
      }))

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) throw itemsError

      // Clear the cart
      const { error: cartError } = await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', user.id)

      if (cartError) throw cartError

      return { success: true, order }
    } catch (error) {
      setError(error.message)
      return { success: false, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const fetchOrders = async (filters = {}) => {
    if (!user) return { data: [], error: 'Not authenticated' }

    try {
      setLoading(true)
      let query = supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            product:products (*)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status)
      }
      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom)
      }
      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo)
      }

      const { data, error } = await query

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      setError(error.message)
      return { data: [], error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const fetchOrder = async (orderId) => {
    if (!user) return { data: null, error: 'Not authenticated' }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            product:products (*)
          )
        `)
        .eq('id', orderId)
        .eq('user_id', user.id)
        .single()

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      setError(error.message)
      return { data: null, error: error.message }
    } finally {
      setLoading(false)
    }
  }

  const subscribeToOrderUpdates = (orderId, callback) => {
    const subscription = supabase
      .channel(`order_${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        (payload) => {
          callback(payload.new)
        }
      )
      .subscribe()

    return () => subscription.unsubscribe()
  }

  return {
    loading,
    error,
    createOrder,
    fetchOrders,
    fetchOrder,
    subscribeToOrderUpdates,
  }
}
```

### Step 4.2: Update Checkout Component

Update `src/components/checkout-page.jsx`:
```javascript
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from './context/CartContext'
import { useOrders } from '../hooks/useOrders'
import { useAuth } from '../contexts/SupabaseAuthContext'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { cartItems, getTotalPrice, clearCart } = useCart()
  const { createOrder } = useOrders()

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    paymentMethod: 'credit_card',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!user) {
      navigate('/login')
      return
    }

    setLoading(true)
    setError('')

    const subtotal = parseFloat(getTotalPrice())
    const tax = subtotal * 0.1 // 10% tax
    const shipping = 5.00
    const discount = 0 // Add promo code logic here
    const total = subtotal + tax + shipping - discount

    const orderData = {
      items: cartItems,
      subtotal,
      tax,
      shipping,
      discount,
      total,
      shippingAddress: {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        postalCode: formData.postalCode,
      },
      paymentMethod: formData.paymentMethod,
    }

    const { success, order, error } = await createOrder(orderData)

    if (success) {
      // Order created successfully
      navigate(`/order-confirmation/${order.id}`)
    } else {
      setError(error)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="text-3xl font-bold">Checkout</h1>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Checkout Form */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Shipping Information</h2>

            <form onSubmit={handleSubmit}>
              {error && (
                <div className="mb-4 p-4 bg-red-50 text-red-800 rounded">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    First Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({
                      ...formData,
                      firstName: e.target.value
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Last Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({
                      ...formData,
                      lastName: e.target.value
                    })}
                    className="w-full p-2 border rounded"
                  />
                </div>
              </div>

              {/* Add more form fields... */}

              <button
                type="submit"
                disabled={loading || cartItems.length === 0}
                className="mt-6 w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Place Order'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Order Summary</h2>

            <div className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p>${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-6 border-t">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${getTotalPrice()}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax</span>
                <span>${(parseFloat(getTotalPrice()) * 0.1).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>$5.00</span>
              </div>
              <div className="flex justify-between font-bold text-lg mt-4 pt-4 border-t">
                <span>Total</span>
                <span>
                  ${(parseFloat(getTotalPrice()) * 1.1 + 5).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

---

## Phase 5: Deployment

### Step 5.1: Environment Variables in Vercel

1. **Go to Vercel Dashboard**
2. **Select your project**
3. **Settings → Environment Variables**
4. **Add variables**:
   ```
   VITE_SUPABASE_URL = your-supabase-url
   VITE_SUPABASE_ANON_KEY = your-anon-key
   ```
5. **Redeploy** to apply changes

### Step 5.2: Update App.jsx

```javascript
import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { SupabaseAuthProvider } from './contexts/SupabaseAuthContext'
import { CartProvider } from './components/context/CartContext'
import { ThemeProvider } from './context/ThemeContext'
import { useAuth } from './contexts/SupabaseAuthContext'

// Import components...

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!user) return <Navigate to="/login" />

  return children
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <SupabaseAuthProvider>
          <CartProvider>
            {/* Your routes here */}
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />

              {/* Protected routes */}
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-orders"
                element={
                  <ProtectedRoute>
                    <MyOrders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <AccountPage />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </CartProvider>
        </SupabaseAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  )
}
```

---

## Troubleshooting

### Common Issues and Solutions

#### 1. CORS Errors
**Problem**: "CORS policy" errors when calling Supabase
**Solution**:
- Check Supabase URL is correct
- Ensure domain is whitelisted in Supabase settings
- Add your Vercel URL to allowed origins

#### 2. Authentication Not Persisting
**Problem**: User logged out on refresh
**Solution**:
```javascript
// Check auth persistence settings
const supabase = createClient(url, key, {
  auth: {
    persistSession: true,
    storage: window.localStorage
  }
})
```

#### 3. Real-time Updates Not Working
**Problem**: Cart/orders not updating in real-time
**Solution**:
- Enable Realtime in Supabase table settings
- Check WebSocket connection
- Verify RLS policies allow SELECT

#### 4. Image Upload Failures
**Problem**: Can't upload images to Storage
**Solution**:
- Check bucket exists and is public
- Verify file size limits (default 50MB)
- Check Storage policies

#### 5. Database Queries Slow
**Problem**: Product fetching is slow
**Solution**:
- Add indexes on frequently queried columns
- Use pagination for large datasets
- Enable connection pooling

---

## Security Considerations

### 1. Row Level Security (RLS)
Always enable RLS on tables:
```sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

### 2. API Key Security
- Never expose service role key
- Use anon key in frontend only
- Rotate keys regularly

### 3. Input Validation
```javascript
// Validate and sanitize inputs
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

// Sanitize for SQL injection prevention
const sanitizeInput = (input) => {
  return input.replace(/[^a-zA-Z0-9 ]/g, '')
}
```

### 4. Authentication Best Practices
- Implement rate limiting
- Use strong password requirements
- Enable 2FA when available
- Log security events

### 5. Data Privacy
- Encrypt sensitive data
- Implement GDPR compliance
- Regular security audits
- User data export/deletion

---

## Next Steps

### Phase 6: Advanced Features (Optional)

1. **Admin Dashboard**
   - Product management CRUD
   - Order management
   - User management
   - Analytics dashboard

2. **Payment Integration**
   - Stripe/PayPal integration
   - Webhook handling
   - Refund processing

3. **Enhanced Features**
   - Product reviews & ratings
   - Wishlist functionality
   - Email notifications
   - Inventory alerts
   - Multi-language support

4. **Performance Optimization**
   - Implement caching with SWR/React Query
   - Image optimization with Next.js Image
   - Code splitting
   - Lazy loading

5. **Analytics & Monitoring**
   - Google Analytics
   - Error tracking (Sentry)
   - Performance monitoring
   - A/B testing

---

## Resources

### Documentation
- [Supabase Docs](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [React Router v6](https://reactrouter.com/en/main)
- [Tailwind CSS](https://tailwindcss.com/docs)

### Tutorials
- [Supabase Auth with React](https://supabase.com/docs/guides/auth/auth-helpers/react)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Realtime Subscriptions](https://supabase.com/docs/guides/realtime)

### Support
- [Supabase Discord](https://discord.supabase.com)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/supabase)
- [GitHub Issues](https://github.com/supabase/supabase/issues)

---

## Conclusion

This guide provides a complete roadmap for transforming your COPPSERIES e-commerce site from a static frontend to a fully functional platform with:
- ✅ Secure authentication
- ✅ Persistent data storage
- ✅ Real-time updates
- ✅ Order management
- ✅ Cross-device synchronization

Follow the phases in order for the smoothest implementation. Test thoroughly at each phase before moving to the next.

Good luck with your implementation! 🚀