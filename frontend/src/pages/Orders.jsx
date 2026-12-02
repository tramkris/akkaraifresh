import { useEffect, useState } from "react";
import api from "../api/axios";

function Orders() {

  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [reviewOrderId, setReviewOrderId] =
    useState(null);

  const [rating, setRating] =
    useState(5);

  const [comment, setComment] =
    useState("");

  const [feedback, setFeedback] =
    useState({});

  const [showFeedback, setShowFeedback] =
    useState(null);

  useEffect(() => {

    loadOrders();

  }, []);

  const loadOrders = async () => {

    try {

      const response =
        await api.get("orders/");

      const sortedOrders =
        [...response.data].sort(
          (a, b) => b.id - a.id
        );

      setOrders(
        sortedOrders
      );

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  };

  const getStatusColor = (status) => {

    switch (status) {

      case "PENDING":
        return "#ffc107";

      case "CONFIRMED":
        return "#007bff";

      case "PREPARING":
        return "#6f42c1";

      case "PACKED":
        return "#fd7e14";

      case "OUT_FOR_DELIVERY":
        return "#17a2b8";

      case "DELIVERED":
        return "#28a745";

      case "CANCELLED":
        return "#dc3545";

      case "DELIVERY_FAILED":
        return "#721c24";

      default:
        return "#555";
    }
  };

  const cancelOrder = async (
    orderId
  ) => {

    try {

      await api.post(
        `orders/${orderId}/cancel/`
      );

      alert(
        "Order Cancelled Successfully"
      );

      loadOrders();

    } catch (error) {

      alert(
        error.response?.data?.error ||
        "Unable to cancel order"
      );

    }

  };

  const submitReview = async () => {

    try {

      await api.post(
        `orders/${reviewOrderId}/review/`,
        {
          rating,
          comment
        }
      );

      alert(
        "Review submitted successfully"
      );

      setReviewOrderId(null);

      setRating(5);

      setComment("");

    } catch (error) {

      alert(
        error.response?.data?.error ||
        "Unable to submit review"
      );

    }

  };

  const submitFeedback = async (
  orderId
  ) => {

    try {

      await api.post(
        `orders/${orderId}/feedback/`,
        {
          comments:
            feedback[orderId]
        }
      );

      alert(
        "Thank you for your feedback"
      );

      setShowFeedback(null);

    } catch (error) {

      alert(
        error.response?.data?.error ||
        "Unable to submit feedback"
      );

    }

  };

  if (loading) {

    return (
      <h2>
        Loading Orders...
      </h2>
    );
  }

  return (

    <div
      style={{
        padding: "20px"
      }}
    >

      <h2>
        My Orders
      </h2>

      {
        orders.length === 0
          ? (
            <h3>
              No Orders Found
            </h3>
          )
          : (
            orders.map(
              (order) => (

                <div
                  key={order.id}
                  style={{
                    border:
                      "1px solid #ddd",
                    borderRadius:
                      "8px",
                    padding:
                      "15px",
                    marginBottom:
                      "20px",
                    backgroundColor:
                      "#fff"
                  }}
                >

                  <h3>
                    Order #{order.id}
                  </h3>

                  <p>

                    <strong>
                      Status:
                    </strong>{" "}

                    <span
                      style={{
                        color:
                          getStatusColor(
                            order.status
                          ),
                        fontWeight:
                          "bold"
                      }}
                    >
                      {
                        order.status
                      }
                    </span>

                  </p>

                  <p>

                    <strong>
                      Payment:
                    </strong>{" "}

                    {
                      order.payment_method
                    }

                  </p>

                  {
                    order.payment_status ===
                      "REFUND_PENDING" && (

                      <p
                        style={{
                          color:
                            "#ff9800",
                          fontWeight:
                            "bold"
                        }}
                      >
                        💰 Refund Pending
                      </p>

                    )
                  }

                  {
                    order.payment_status ===
                      "REFUNDED" && (

                      <p
                        style={{
                          color:
                            "green",
                          fontWeight:
                            "bold"
                        }}
                      >
                        ✅ Money Refunded
                      </p>

                    )
                  }

                  <p>

                    <strong>
                      Amount:
                    </strong>{" "}

                    ₹
                    {
                      order.total_amount
                    }

                  </p>

                  <p>

                    <strong>
                      Date:
                    </strong>{" "}

                    {
                      new Date(
                        order.created_at
                      ).toLocaleDateString()
                    }

                  </p>

                  {
                    order.delivery_address && (

                      <p>

                        <strong>
                          Delivery Address:
                        </strong>{" "}

                        {
                          order.delivery_address
                        }

                      </p>

                    )
                  }

                  {
                    [
                      "CONFIRMED",
                      "PENDING"
                    ].includes(
                      order.status
                    ) && (

                      <button

                        onClick={() =>
                          cancelOrder(
                            order.id
                          )
                        }

                        style={{
                          backgroundColor:
                            "#dc3545",
                          color:
                            "white",
                          border:
                            "none",
                          padding:
                            "10px 15px",
                          borderRadius:
                            "5px",
                          cursor:
                            "pointer",
                          marginTop:
                            "10px"
                        }}

                      >
                        Cancel Order
                      </button>

                    )
                  }

                  {
                    order.status ===
                      "DELIVERED" && (

                      <button

                        onClick={() =>
                          setReviewOrderId(
                            order.id
                          )
                        }

                        style={{
                          backgroundColor:
                            "#5E9400",
                          color:
                            "white",
                          border:
                            "none",
                          padding:
                            "10px 15px",
                          borderRadius:
                            "5px",
                          cursor:
                            "pointer",
                          marginTop:
                            "10px",
                          marginLeft:
                            "10px"
                        }}

                      >
                        ⭐ Rate Order
                      </button>

                    )
                  }

                  {
                    reviewOrderId ===
                      order.id && (

                      <div
                        style={{
                          marginTop: "15px",
                          padding: "15px",
                          border:
                            "1px solid #ddd",
                          borderRadius:
                            "8px"
                        }}
                      >

                        <h4>
                          Rate Your Experience
                        </h4>

                        <select

                          value={rating}

                          onChange={(e) =>
                            setRating(
                              e.target.value
                            )
                          }

                          style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "10px"
                          }}

                        >

                          <option value="5">
                            ⭐⭐⭐⭐⭐ Excellent
                          </option>

                          <option value="4">
                            ⭐⭐⭐⭐ Good
                          </option>

                          <option value="3">
                            ⭐⭐⭐ Average
                          </option>

                          <option value="2">
                            ⭐⭐ Poor
                          </option>

                          <option value="1">
                            ⭐ Very Poor
                          </option>

                        </select>

                        <textarea

                          value={comment}

                          onChange={(e) =>
                            setComment(
                              e.target.value
                            )
                          }

                          placeholder="Write your review"

                          rows="3"

                          style={{
                            width: "100%",
                            marginBottom: "10px"
                          }}

                        />

                        <button

                          onClick={
                            submitReview
                          }

                          style={{
                            backgroundColor:
                              "#007bff",
                            color:
                              "white",
                            border:
                              "none",
                            padding:
                              "10px 15px",
                            borderRadius:
                              "5px"
                          }}

                        >
                          Submit Review
                        </button>

                      </div>

                    )
                  }

                  <hr />

                  <h4>
                    Order Items
                  </h4>

                  {
                    order.items &&
                    order.items.length > 0
                      ? (
                        order.items.map(
                          (
                            item
                          ) => (

                            <div
                              key={
                                item.id
                              }
                              style={{
                                padding:
                                  "5px 0"
                              }}
                            >

                              {
                                item.product_name
                              }

                              {" x "}

                              {
                                item.quantity
                              }

                              {" - ₹"}

                              {
                                item.line_total
                              }

                            </div>

                          )
                        )
                      )
                      : (
                        <p>
                          No Items
                        </p>
                      )
                  }

                </div>

              )
            )
          )
      }

    </div>

  );

}

export default Orders;