import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [cartQty, setCartQty] = useState({});

  const navigate = useNavigate();

  useEffect(() => {
    loadProducts();
    loadCart();
  }, []);

  // Inject ItemList / Product schema for SEO once products are loaded
  useEffect(() => {
    if (!products.length) return;

    const scriptId = "akkaraifresh-products-jsonld";
    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      document.head.appendChild(script);
    }

    const itemListSchema = {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "AkkaraiFresh Cut Fruits & Salads - Sholinganallur",
      itemListElement: products.slice(0, 20).map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: product.name,
          image: product.image_url || "https://www.akkaraifresh.in/products/no-image.png",
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.price,
            availability:
              product.stock_quantity > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            areaServed: {
              "@type": "PostalAddress",
              addressLocality: "Sholinganallur",
              postalCode: "600119",
              addressCountry: "IN",
            },
          },
        },
      })),
    };

    script.textContent = JSON.stringify(itemListSchema);

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [products]);

  // Load all products
  const loadProducts = async () => {
    try {
      const response = await api.get("products/");
      const data = response.data;

      setProducts(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (error) {
      console.error("Error loading products:", error);

      if (!error.response) {
        setTimeout(loadProducts, 3000);
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  // Load existing cart quantities
  const loadCart = async () => {
    try {
      const response = await api.get("cart/");
      const qtyMap = {};
      const items = response.data?.items || [];

      items.forEach((item) => {
        const productId =
          typeof item.product === "object"
            ? item.product?.id
            : item.product;

        if (productId != null) {
          qtyMap[productId] = item.quantity;
        }
      });

      setCartQty(qtyMap);
    } catch (error) {
      console.error("Error loading cart:", error);

      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        setCartQty({});
      }
    }
  };

  // Add a product to the cart
  const addToCart = async (productId) => {
    try {
      await api.post("cart/add/", {
        product_id: productId,
        quantity: 1,
      });

      setCartQty((prev) => ({
        ...prev,
        [productId]: (prev[productId] || 0) + 1,
      }));

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Error adding product to cart:", error);

      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        alert("Please login to add items to your cart.");
        navigate("/login");
        return;
      }

      alert(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          "Unable to add product to cart."
      );
    }
  };

  // Decrease product quantity in the cart
  const decreaseQty = async (productId) => {
    try {
      const currentQty = cartQty[productId] || 0;

      if (currentQty <= 0) {
        return;
      }

      await api.post("cart/decrease/", {
        product_id: productId,
      });

      setCartQty((prev) => ({
        ...prev,
        [productId]: Math.max(
          (prev[productId] || 0) - 1,
          0
        ),
      }));

      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Error decreasing product quantity:", error);

      alert(
        error.response?.data?.error ||
          error.response?.data?.detail ||
          "Unable to decrease product quantity."
      );
    }
  };

  // Search products by name
  const filteredProducts = products.filter((product) =>
    product.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <h2>Loading Products...</h2>;
  }

  return (
    <div style={{ padding: "20px" }}>
      {/* Banner */}
      <div
        style={{
          marginBottom: "30px",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        <img
          src="/banners/home-banner.png"
          alt="AkkaraiFresh Fresh Cut Fruits & Salads Banner - Sholinganallur"
          style={{
            width: "100%",
            display: "block",
            borderRadius: "12px",
            objectFit: "cover",
          }}
        />
      </div>

      <div
        style={{
          background: "#e8f5e9",
          padding: "12px",
          borderRadius: "8px",
          marginBottom: "20px",
          textAlign: "center",
          color: "#2e7d32",
          fontWeight: "bold",
        }}
      >
        📍 Serving Only Pincode (Sholinganallur) 600119 | 🚚 Delivery 7:00 AM - 9:00 AM | 📦 Order Before 9:00 PM
      </div>

      {/* Main SEO heading */}
      <h1 style={{ color: "#5E9400", fontSize: "1.8rem", marginBottom: "8px" }}>
        🥗 Fresh Cut Fruits & Healthy Salads in Sholinganallur
      </h1>

      <p
        style={{
          color: "#2e7d32",
          fontWeight: "bold"
        }}
      >
        🌿 Freshly Cut Every Day | No Preservatives
      </p>

      <p
        style={{
          color: "#666",
          marginBottom: "20px",
        }}
      >
        Buy fresh cut fruit cups, salads, and coconut slices online in Sholinganallur (600119).
      </p>

      {/* Search */}
      <input
        type="text"
        placeholder="Search Products..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          padding: "12px",
          marginBottom: "25px",
          border: "1px solid #ddd",
          borderRadius: "8px",
          boxSizing: "border-box",
        }}
      />

      <a
        href="https://wa.me/919677184209"
        target="_blank"
        rel="noreferrer"
        style={{
          display: "block",
          backgroundColor: "#25D366",
          color: "white",
          textAlign: "center",
          padding: "12px",
          borderRadius: "8px",
          marginBottom: "20px",
          fontWeight: "bold",
          textDecoration: "none",
          fontSize: "15px"
        }}
      >
        📞 Need help with your order? Chat with AkkaraiFresh on WhatsApp: 9677184209
      </a>

      {/* Product grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            style={{
              border: "1px solid #e5e5e5",
              borderRadius: "10px",
              padding: "15px",
              backgroundColor: "#fff",
              boxShadow: "0 2px 4px rgba(0,0,0,0.08)",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-4px)";
              e.currentTarget.style.boxShadow =
                "0 8px 16px rgba(0,0,0,0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 2px 4px rgba(0,0,0,0.08)";
            }}
          >
            {/* Product image */}
            <div
              style={{
                height: "180px",
                borderRadius: "8px",
                marginBottom: "15px",
                overflow: "hidden",
                backgroundColor: "#f5f5f5",
                position: "relative",
              }}
            >
              <img
                src={
                  product.image_url ||
                  "/products/no-image.png"
                }
                alt={`${product.name || "Product"} - Fresh Cut Fruits Sholinganallur AkkaraiFresh`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/products/no-image.png";
                }}
              />

              {product.is_bestseller && (
                <div
                  style={{
                    position: "absolute",
                    top: "8px",
                    left: "8px",
                    backgroundColor: "#ff9800",
                    color: "#fff",
                    padding: "6px 12px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                >
                  ⭐ Bestseller
                </div>
              )}
            </div>

            <h2>{product.name}</h2>

            <p
              style={{
                color: "#2e7d32",
                fontSize: "13px",
                fontWeight: "bold",
                margin: "4px 0",
              }}
            >
              🌿 Freshly Cut Today
            </p>

            <p
              style={{
                color: "#444",
                fontSize: "13px",
                fontWeight: "600",
                margin: "4px 0",
              }}
            >
              ⚖️ Net Weight: {product.weight || "250 g"}
            </p>

            {/* Price */}
            <h3 style={{ color: "#5E9400" }}>
              ₹ {product.price}
            </h3>

            {/* Stock */}
            <p
              style={{
                color:
                  product.stock_quantity > 0
                    ? "green"
                    : "red",
                fontWeight: "bold",
                marginBottom: "15px",
              }}
            >
              {product.stock_quantity > 0
                ? "✅ Available"
                : "❌ Fresh Batch Sold Out"}
            </p>

            {/* Cart controls */}
            {product.stock_quantity <= 0 ? (
              <button
                type="button"
                disabled
                style={{
                  width: "100%",
                  backgroundColor: "#999",
                  color: "#fff",
                  border: "none",
                  padding: "10px",
                  borderRadius: "6px",
                  cursor: "not-allowed",
                }}
              >
                Out Of Stock
              </button>
            ) : (cartQty[product.id] || 0) === 0 ? (
              <button
                type="button"
                onClick={() => addToCart(product.id)}
                style={{
                  width: "100%",
                  backgroundColor: "#cc0000",
                  color: "#fff",
                  border: "none",
                  padding: "10px",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Add
              </button>
            ) : (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  border: "1px solid #ddd",
                  borderRadius: "6px",
                  padding: "10px",
                }}
              >
                <button
                  type="button"
                  onClick={() => decreaseQty(product.id)}
                  aria-label={`Decrease ${product.name} quantity`}
                >
                  -
                </button>

                <strong>{cartQty[product.id]}</strong>

                <button
                  type="button"
                  onClick={() => addToCart(product.id)}
                  aria-label={`Increase ${product.name} quantity`}
                >
                  +
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;