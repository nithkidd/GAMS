import React from "react";
import "./styles/theme.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { motion } from "framer-motion";
import Navbar from "./components/Navbar";
import Carousel from "./components/Carousel";
import Section from "./components/Section";
import Footer from "./components/Footer";
import { ThemeProvider } from "./context/ThemeContext";
import { SupabaseAuthProvider } from "./context/SupabaseAuthContext";
import { CartProvider } from "./context/CartContext";
import Login from "./components/auth/Login";
import SignUp from "./components/auth/Signup";
import ForgetPassword from "./components/auth/ForgetPassword";
import HomePage from "./pages/HomePage";
import ShopCategories from "./pages/ShopCategories";
import ProductOverview from "./pages/ProductOverview";
import CartPage from "./pages/CartPage";
import AccountPage from "./pages/AccountPage";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import CheckoutPage from "./pages/CheckoutPage";
import MyOrders from "./pages/MyOrders";

function classNames(...classes) {
  return classes.filter(Boolean).join(" ");
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <SupabaseAuthProvider>
          <CartProvider>
            <motion.div
              className="min-h-screen flex flex-col"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <motion.div
                initial={{ y: -50 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Navbar />
              </motion.div>
              <main className="flex-grow">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopCategories />} />
                  <Route path="/product/:id" element={<ProductOverview />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/my-orders" element={<MyOrders />} />
                  <Route path="/account" element={<AccountPage />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/forget-password" element={<ForgetPassword />} />
                  <Route path="/about" element={<AboutUs />} />
                  <Route path="/contact" element={<ContactUs />} />
                </Routes>
              </main>
              <motion.div
                initial={{ y: 50 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Footer />
              </motion.div>
            </motion.div>
          </CartProvider>
        </SupabaseAuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
