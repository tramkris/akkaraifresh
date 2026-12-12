import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Payment() {
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const navigate = useNavigate();

  const placeOrder = async () => {

    try {

      const selectedAddress =
        JSON.parse(
          localStorage.getItem(
            "delivery_address"
          )
        );

      if (!selectedAddress) {

        alert(
          "Please select a delivery address."
        );

        navigate("/address");

        return;
      }

      const response = await api.post(
        "orders/create/",
        {
          payment_method:
            paymentMethod,

          delivery_address:
            `${selectedAddress.house_no},
            ${selectedAddress.street},
            ${selectedAddress.mobile},
            ${selectedAddress.city} -
            ${selectedAddress.pincode}`
        }
      );

      const orderId =
        response.data.order_id;

      await api.post(
        "payments/create/",
        {
          order_id: orderId,
          payment_method: paymentMethod
        }
      );

      alert("Order Placed Successfully");

      navigate("/orders");

    } catch (error) {

      console.error(error);

      console.log(
        "Backend Error:",
        error.response?.data
      );

      alert(
        error.response?.data?.error ||
        "Failed to place order"
      );


    }

  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "0 auto",
        padding: "20px",
      }}
    >
      <h2>Payment Options</h2>

      {/* Cash on Delivery */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "8px",
          padding: "15px",
          marginBottom: "15px",
        }}
      >
        <label>
          <input
            type="radio"
            name="payment"
            value="COD"
            checked={paymentMethod === "COD"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />{" "}
          Cash on Delivery
        </label>
      </div>

      {/* UPI QR Code */}
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: "8px",
          padding: "15px",
          marginBottom: "15px",
        }}
      >
        <label>
          <input
            type="radio"
            name="payment"
            value="UPI"
            checked={paymentMethod === "UPI"}
            onChange={(e) => setPaymentMethod(e.target.value)}
          />{" "}
          UPI QR Code
        </label>

        {paymentMethod === "UPI" && (
          <div style={{ marginTop: "15px" }}>
            <img
              src="/GPay_QR_Code.jpeg"
              alt="UPI QR Code"
              style={{
                width: "250px",
                maxWidth: "100%",
                border: "1px solid #ddd",
                borderRadius: "8px",
              }}
            />

            <p>Scan the QR code to pay using your UPI app.</p>
            <p>
              UPI ID: <strong>ramkrist7-1@oksbi</strong>
            </p>
          </div>
        )}
      </div>

      {/* Place Order */}
      <button
        type="button"
        onClick={placeOrder}
        style={{
          backgroundColor: "#218838",
          color: "white",
          padding: "12px 20px",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "16px",
        }}
      >
        {
          paymentMethod === "UPI"
            ? "I Have Paid - Place Order"
            : "Place Order"
        }
      </button>
    </div>
  );
}

export default Payment;
