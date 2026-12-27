import {
  Routes,
  Route,
  Link,
  useLocation
} from "react-router-dom";

import api from "./api/axios";

import {
  useEffect,
  useState
} from "react";

import { useAuth }
from "./context/AuthContext";

import Address
from "./pages/Address";

import AdminOrders
from "./pages/AdminOrders";

import Login from "./pages/Login";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import Delivery from "./pages/Delivery";

import {
  FaWhatsapp,
  FaInstagram,
  FaFacebook,
  FaYoutube
} from "react-icons/fa";

import "./Footer.css";

const ROUTE_SEO = {
  "/": {
    title: "AkkaraiFresh | Buy Fresh Cut Fruits Online in Sholinganallur, Chennai",
    description:
      "Buy fresh cut fruits online in Sholinganallur, Karapakkam & OMR (Chennai 600119). Fruit cups, salads, and coconut slices delivered 7:00 AM – 9:00 AM."
  },
  "/cart": {
    title: "Your Cart | AkkaraiFresh Sholinganallur",
    description: "Review your fresh cut fruit cups, salads, and coconut slices before morning delivery."
  },
  "/checkout": {
    title: "Checkout | AkkaraiFresh",
    description: "Confirm your morning delivery slot (7:00 AM – 9:00 AM) in Sholinganallur, Chennai."
  },
  "/orders": {
    title: "My Orders | AkkaraiFresh",
    description: "Track your AkkaraiFresh fresh cut fruit and salad orders."
  },
  "/login": {
    title: "Login | AkkaraiFresh",
    description: "Sign in to manage your AkkaraiFresh orders and delivery address."
  }
};

function App() {
  const location = useLocation();

  const [cartCount, setCartCount] =
    useState(0);

  const {
    isLoggedIn,
    user,
    logout
  } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  // Update document title, meta description, and canonical per route
  useEffect(() => {
    const seo = ROUTE_SEO[location.pathname] || {
      title: "AkkaraiFresh | Fresh Cut Fruits & Salads in Sholinganallur",
      description:
        "Freshly cut fruit cups, pomegranate pearls, salads, and coconut slices delivered in Sholinganallur, Chennai."
    };

    document.title = seo.title;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", seo.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    const cleanPath = location.pathname === "/" ? "/" : location.pathname;
    canonical.setAttribute("href", `https://www.akkaraifresh.in${cleanPath}`);
  }, [location.pathname]);

  useEffect(() => {
    loadCartCount();
  }, [isLoggedIn]);

  useEffect(() => {
    const handleCartUpdate = () => {
      console.log("Cart event received");
      loadCartCount();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, []);

  const loadCartCount = async () => {
    try {
      if (!isLoggedIn) {
        setCartCount(0);
        return;
      }

      const response = await api.get("cart/");

      console.log(
        "Full Cart Response:",
        JSON.stringify(response.data, null, 2)
      );

      const items = response.data?.items || [];

      console.log("Cart Items:", items);

      const totalQty = items.reduce(
        (sum, item) => sum + item.quantity,
        0
      );

      console.log("Cart Count:", totalQty);

      setCartCount(totalQty);

      console.log("Badge Updated:", totalQty);
    } catch (error) {
      console.error("Cart Count Error:", error);
    }
  };

  return (
    <div>
      {/* Header */}
      <header
        style={{
          backgroundColor: "#5E9400",
          color: "white"
        }}
      >
        <div
          style={{
            width: "95%",
            maxWidth: "1400px",
            margin: "0 auto",
            padding: "10px 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "nowrap"
          }}
        >
          <Link
            to="/"
            style={{
              color: "white",
              textDecoration: "none",
              fontSize: "18px",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: "8px"
            }}
          >
            <img
              src="products/akkaraifresh-logo.png"
              alt="AkkaraiFresh"
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                objectFit: "cover"
              }}
            />
            <span>AkkaraiFresh</span>
          </Link>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "15px",
              flexWrap: "wrap",
              justifyContent: "flex-end"
            }}
          >
            {user?.role !== "DELIVERY" && (
              <Link
                to="/cart"
                style={{
                  color: "white",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  fontWeight: "bold"
                }}
              >
                🛒 Cart
                {cartCount > 0 && <span>({cartCount})</span>}
              </Link>
            )}

            {isLoggedIn && (
              <Link
                to="/orders"
                style={{
                  color: "white",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "5px",
                  fontWeight: "bold"
                }}
              >
                📦 Orders
              </Link>
            )}

            {user?.role === "ADMIN" && (
              <Link
                to="/admin-orders"
                style={{
                  color: "white",
                  textDecoration: "none",
                  fontWeight: "bold"
                }}
              >
                ⚙️ Admin
              </Link>
            )}

            {user?.role === "DELIVERY" && (
              <Link
                to="/delivery"
                style={{
                  color: "white",
                  textDecoration: "none",
                  fontWeight: "bold"
                }}
              >
                🚚 Delivery
              </Link>
            )}

            <Link
              to="/login"
              style={{
                color: "white",
                textDecoration: "none",
                fontSize: "24px"
              }}
            >
              👤
            </Link>

            {isLoggedIn ? (
              <>
                <span>
                  👋{" "}
                  <strong>{user?.first_name}</strong>
                </span>

                <button
                  onClick={handleLogout}
                  style={{
                    cursor: "pointer",
                    padding: "6px 12px",
                    borderRadius: "5px",
                    border: "none"
                  }}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/login"
                style={{
                  color: "white"
                }}
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <div
        style={{
          width: "85%",
          maxWidth: "1280px",
          margin: "20px auto"
        }}
      >
        {/* Routes */}
        <Routes>
          {/* Home Page = Products */}
          <Route path="/" element={<Products />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/address" element={<Address />} />
          <Route path="/admin-orders" element={<AdminOrders />} />
        </Routes>

        {/* Local SEO & Delivery Summary */}
        <section
          aria-label="Fresh Cut Fruit Delivery in Sholinganallur"
          style={{
            marginTop: "36px",
            padding: "20px",
            backgroundColor: "#f7faef",
            borderRadius: "8px",
            border: "1px solid #dce8c4"
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: "1.2rem", color: "#2f4f00" }}>
            Fresh Cut Fruits & Salad Delivery in Sholinganallur, Chennai (600119)
          </h2>
          <p style={{ margin: "8px 0", lineHeight: 1.6 }}>
            Buy fresh cut fruits online from AkkaraiFresh across{" "}
            <strong>Sholinganallur</strong>, <strong>Karapakkam</strong>, and nearby{" "}
            <strong>OMR</strong> localities. Every batch is freshly prepared with daily
            morning delivery from <strong>7:00 AM to 9:00 AM</strong> (orders before 9:00 PM).
          </p>
          <p style={{ margin: 0, lineHeight: 1.6, fontSize: "0.95rem" }}>
            Popular items: 150g Fruit Cups (Muskmelon, Pineapple, Apple, Papaya, Watermelon,
            Pomegranate Pearls), Garden Fresh, Beetroot & Sweet Corn Salads, and Fresh Coconut Slices.
          </p>
        </section>
      </div>

      {/* Footer */}
      <footer className="af-footer">
        <div className="af-footer-container">
          {/* Column 1 - About */}
          <div>
            <h3>AkkaraiFresh 🌿</h3>
            <p>Fresh Fruit Cups & Healthy Salads</p>
            <p>Freshly prepared with care.</p>
            <p>📍 Sholinganallur, Chennai</p>
          </div>

          {/* Column 2 - Quick Links */}
          <div>
            <h4>Quick Links</h4>
            <div className="af-footer-links">
              <Link to="/">Home</Link>
              <Link to="/cart">Cart</Link>
              <Link to="/orders">My Orders</Link>
            </div>
          </div>

          {/* Column 3 - Customer Support */}
          <div className="af-footer-support">
            <h4>Customer Support</h4>
            <div className="af-footer-links">
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=akkaraifresh@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                📧 Email Support
              </a>
              <a
                href="https://wa.me/919677184209"
                target="_blank"
                rel="noopener noreferrer"
              >
                💬 WhatsApp Support
              </a>
            </div>

            <h4 style={{ marginTop: "25px" }}>Follow Us</h4>
            <div className="af-social-icons">
              <a
                href="https://www.instagram.com/akkaraifresh/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                style={{ color: "#E1306C" }}
              >
                <FaInstagram size={24} />
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=61597043352525"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                style={{ color: "#1877F2" }}
              >
                <FaFacebook size={24} />
              </a>
              <a
                href="https://www.youtube.com/@AkkaraiFresh"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                style={{ color: "#FF0000" }}
              >
                <FaYoutube size={24} />
              </a>
            </div>
          </div>

          {/* Column 4 - Delivery & Contact */}
          <div className="af-footer-contact">
            <h4>Delivery & Contact</h4>
            <p>
              <span>📍</span>
              <span>
                <strong>Service Area:</strong>
                <br />
                Sholinganallur - 600119
              </span>
            </p>
            <p>
              <span>🚚</span>
              <span>
                <strong>Daily Delivery:</strong>
                <br />
                7:00 AM - 9:00 AM
              </span>
            </p>
            <p>
              <span>📦</span>
              <span>
                <strong>Order Cutoff:</strong>
                <br />
                Order before 9:00 PM for next-day morning delivery
              </span>
            </p>
            <p>
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=akkaraifresh@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                📧 Email Support
              </a>
            </p>
            <p>
              <a
                href="https://wa.me/919677184209"
                target="_blank"
                rel="noopener noreferrer"
                className="af-whatsapp-link"
              >
                <FaWhatsapp size={20} />
                9677184209
              </a>
            </p>
          </div>
        </div>

        {/* Copyright */}
        <div className="af-footer-bottom">
          © 2026 AkkaraiFresh. All Rights Reserved.
          <br />
          Freshness Delivered with Care 🌿
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href="https://wa.me/919677184209"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with AkkaraiFresh on WhatsApp"
        style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          backgroundColor: "#25D366",
          color: "white",
          width: "70px",
          height: "70px",
          borderRadius: "50%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          textDecoration: "none",
          zIndex: 1000,
          boxShadow: "0 4px 10px rgba(0,0,0,0.3)"
        }}
      >
        <FaWhatsapp size={38} />
      </a>
    </div>
  );
}

export default App;