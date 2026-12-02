import { useEffect, useState } from "react";
import api from "../api/axios";

function AdminOrders() {

  const [orders, setOrders] =
    useState([]);

  const [partners, setPartners] =
    useState([]);

  const [selectedPartner, setSelectedPartner] =
    useState({});

  useEffect(() => {

    loadOrders();

    loadDeliveryPartners();

  }, []);

  const loadOrders = async () => {

    try {

      const response =
        await api.get(
          "orders/admin/"
        );

      const ordersData =
        Array.isArray(
          response.data
        )
          ? response.data
          : response.data.results || [];

      const sortedOrders =
        [...ordersData].sort(
          (a, b) =>
            b.id - a.id
        );

      setOrders(
        sortedOrders
      );

    } catch (error) {

      console.error(
        "Error loading orders:",
        error
      );

    }

  };

  const loadDeliveryPartners =
    async () => {

      try {

        const response =
          await api.get(
            "delivery-partners/"
          );

        const partnersData =
          Array.isArray(
            response.data
          )
            ? response.data
            : response.data.results || [];

        setPartners(
          partnersData
        );

      } catch (error) {

        console.error(
          "Error loading delivery partners:",
          error
        );

      }

    };

  const assignDelivery =
    async (orderId) => {

      const partnerId =
        selectedPartner[
          orderId
        ];

      if (!partnerId) {

        alert(
          "Please select a delivery partner"
        );

        return;

      }

      try {

        await api.post(
          "delivery/assign/",
          {
            order_id: orderId,
            partner_id:
              partnerId,
          }
        );

        alert(
          "Delivery Assigned Successfully"
        );

        loadOrders();

      } catch (error) {

        console.error(
          error
        );

        alert(
          error.response
            ?.data?.error ||
            "Unable to Assign Delivery"
        );

      }

    };

  const processRefund =
    async (paymentId) => {

      try {

        await api.post(
          `payments/${paymentId}/refund/`
        );

        alert(
          "Refund Completed"
        );

        loadOrders();

      } catch (error) {

        alert(
          error.response
            ?.data?.error ||
            "Refund failed"
        );

      }

    };

  const getStatusColor =
    (status) => {

      switch (status) {

        case "PENDING":
          return "#ffc107";

        case "CONFIRMED":
          return "#007bff";

        case "PACKED":
          return "#fd7e14";

        case "DELIVERED":
          return "#28a745";

        case "CANCELLED":
          return "#dc3545";

        default:
          return "#555";

      }

    };

  const canRefund =
    (order) => {

      return (
        order.status ===
          "CANCELLED" &&
        order.payment_method ===
          "UPI" &&
        order.payment_status ===
          "REFUND_PENDING"
      );

    };

  const confirmPayment = async (
    orderId
  ) => {

    try {

      await api.post(
        `orders/${orderId}/confirm-payment/`
      );

      alert(
        "Payment Verified and Order Confirmed"
      );


      loadOrders();

    } catch (error) {

      alert(
        error.response?.data?.error ||
        "Unable to verify payment"
      );

    }

  };

  const cancelOrder = async (orderId) => {
    try {
      await api.post(
        `admin/orders/${orderId}/cancel/`
      );

      alert("Order cancelled");

      loadOrders();

    } catch (err) {
      alert(
        err.response?.data?.error ||
        "Failed to cancel order"
      );
    }
  };

  return (

    <div
      style={{
        padding: "20px"
      }}
    >

      <h2>
        Admin Orders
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
                      "10px",
                    marginBottom:
                      "20px",
                    padding:
                      "15px",
                    backgroundColor:
                      "#fff"
                  }}
                >

                  <h3>
                    Order #{order.id}
                  </h3>

                  <p>
                    Customer:
                    {" "}
                    {
                      order.customer_name
                    }
                  </p>

                  <p>
                    Total:
                    ₹
                    {
                      order.total_amount
                    }
                  </p>

                  <p>
                    Payment:
                    {" "}
                    {
                      order.payment_method
                    }
                  </p>

                  <p>

                    Status:
                    {" "}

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

                  {
                    order.status === "PENDING" && (

                      <div>
                        <button
                          onClick={() =>
                            confirmPayment(order.id)
                          }
                          style={{
                            backgroundColor: "#007bff",
                            color: "white",
                            border: "none",
                            padding: "10px 15px",
                            borderRadius: "5px",
                            cursor: "pointer",
                            marginRight: "10px",
                          }}
                        >
                          Confirm Order
                        </button>

                        <button
                          onClick={() =>
                            cancelOrder(order.id)
                          }
                          style={{
                            backgroundColor: "#dc3545",
                            color: "white",
                            border: "none",
                            padding: "10px 15px",
                            borderRadius: "5px",
                            cursor: "pointer",
                          }}
                        >
                          Cancel Order
                        </button>
                      </div>

                    )
                  }

                  {
                    !(
                      order.payment_method === "COD" &&
                      order.payment_status === "PENDING"
                    ) &&
                    order.payment_status && (

                      <p>

                        {
                          order.payment_status === "REFUND_PENDING" ||
                          order.payment_status === "REFUNDED"
                            ? "Refund Status: "
                            : "Payment Status: "
                        }

                        <strong>
                          {order.payment_status}
                        </strong>

                      </p>

                    )
                  }

                  <p>
                    Address:
                    {" "}
                    {
                      order.delivery_address
                    }
                  </p>

                  {
                    order.rating && (

                      <div
                        style={{
                          marginTop: "15px",
                          padding: "10px",
                          backgroundColor: "#f8f9fa",
                          borderRadius: "5px"
                        }}
                      >

                        <strong>
                          Customer Review
                        </strong>

                        <p>
                          Rating:
                          {" "}
                          {"⭐".repeat(order.rating)}
                        </p>

                        <p>
                          {
                            order.review
                          }
                        </p>

                      </div>

                    )
                  }

                  {
                    canRefund(
                      order
                    ) && (

                      <button

                        onClick={() =>
                          processRefund(
                            order.payment_id
                          )
                        }

                        style={{
                          backgroundColor:
                            "#ff9800",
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
                          marginRight:
                            "10px"
                        }}

                      >
                        Proceed Refund
                      </button>

                    )
                  }

                  <hr />

                  {
                    order.status ===
                      "CONFIRMED" && (

                      <>

                        <select

                          value={
                            selectedPartner[
                              order.id
                            ] || ""
                          }

                          onChange={(
                            e
                          ) =>
                            setSelectedPartner(
                              (
                                previous
                              ) => ({
                                ...previous,

                                [order.id]:
                                  e.target.value
                              })
                            )
                          }

                          style={{
                            padding:
                              "8px",
                            marginRight:
                              "10px",
                            marginBottom:
                              "10px"
                          }}

                        >

                          <option value="">
                            Select Delivery Partner
                          </option>

                          {
                            partners.map(
                              (
                                partner
                              ) => (

                                <option
                                  key={
                                    partner.id
                                  }
                                  value={
                                    partner.id
                                  }
                                >
                                  {
                                    partner.first_name
                                  }
                                </option>

                              )
                            )
                          }

                        </select>

                        <button

                          onClick={() =>
                            assignDelivery(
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
                              "pointer"
                          }}

                        >
                          Assign Delivery
                        </button>

                      </>

                    )
                  }

                  {["CONFIRMED", "PACKED"].includes(order.status) && (
                    <button
                      onClick={() =>
                        cancelOrder(order.id)
                      }
                      style={{
                        backgroundColor: "#dc3545",
                        color: "white",
                        border: "none",
                        padding: "10px 15px",
                        borderRadius: "5px",
                        cursor: "pointer",
                        marginTop: "10px",
                      }}
                    >
                      Cancel Order
                    </button>
                  )}

                </div>

              )
            )
          )
      }

    </div>

  );

}

export default AdminOrders;