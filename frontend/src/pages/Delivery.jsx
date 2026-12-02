import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Delivery() {
  const { user } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("delivery/orders/");
      const data = response.data;

      setOrders(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      console.error("Error loading deliveries:", err);
      setError("Unable to load deliveries. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "DELIVERY") {
      loadOrders();
    } else {
      setLoading(false);
    }
  }, [user, loadOrders]);

  const updateStatus = async (deliveryId, status) => {
    try {
      setUpdatingId(deliveryId);
      setError("");

      await api.post(`delivery/update/${deliveryId}/`, {
        status,
      });

      await loadOrders();
    } catch (err) {
      console.error("Error updating delivery status:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to update delivery status. Please try again."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (user?.role !== "DELIVERY") {
    return (
      <div style={{ padding: "20px" }}>
        <h2>Access Denied</h2>
        <p>Only delivery staff can access this page.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ padding: "20px" }}>
        <h2>Loading Deliveries...</h2>
      </div>
    );
  }

  return (
    <div
      style={{
        padding: "20px",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      <h2>My Deliveries</h2>

      {error && (
        <p role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}

      <button type="button" onClick={loadOrders}>
        Refresh Deliveries
      </button>

      {orders.length === 0 ? (
        <h3>No Deliveries Assigned</h3>
      ) : (
        orders.map((delivery) => {
          const isUpdating = updatingId === delivery.id;

          const hasCoordinates =
            delivery.latitude != null &&
            delivery.longitude != null;

          const mapUrl = hasCoordinates
            ? `https://www.google.com/maps?q=${encodeURIComponent(
                `${delivery.latitude},${delivery.longitude}`
              )}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                delivery.address || ""
              )}`;

          return (
            <div
              key={delivery.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: "10px",
                padding: "15px",
                marginTop: "20px",
                marginBottom: "20px",
                backgroundColor: "#fff",
              }}
            >
              <h3>Order #{delivery.order_id}</h3>

              <p>
                <strong>Status:</strong>{" "}
                {delivery.status || "Pending"}
              </p>

              <hr />

              <h4>Customer</h4>

              <p>
                <strong>Name:</strong>{" "}
                {delivery.customer_name || "Not provided"}
              </p>

              <p>
                <strong>Address:</strong>{" "}
                {delivery.address || "Not provided"}
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  marginTop: "10px",
                }}
              >
                {delivery.mobile && (
                  <a href={`tel:${delivery.mobile}`}>
                    📞 Call Customer
                  </a>
                )}

                {(hasCoordinates || delivery.address) && (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    🗺️ Navigate
                  </a>
                )}
              </div>

              <hr />

              <h4>Order Items</h4>

              {delivery.items?.length ? (
                delivery.items.map((item, index) => (
                  <div key={item.id ?? index}>
                    {item.product_name ||
                      item.product?.name ||
                      "Product"}
                    {" x "}
                    {item.quantity}
                  </div>
                ))
              ) : (
                <p>No items listed.</p>
              )}

              <hr />

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() =>
                    updateStatus(delivery.id, "PACKED")
                  }
                >
                  {isUpdating ? "Updating..." : "Packed"}
                </button>

                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() =>
                    updateStatus(
                      delivery.id,
                      "OUT_FOR_DELIVERY"
                    )
                  }
                >
                  Out For Delivery
                </button>

                <button
                  type="button"
                  disabled={isUpdating}
                  onClick={() =>
                    updateStatus(delivery.id, "DELIVERED")
                  }
                >
                  Delivered
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default Delivery;