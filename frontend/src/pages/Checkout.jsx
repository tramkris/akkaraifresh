import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Checkout() {

  const navigate = useNavigate();

  const [address, setAddress] =
    useState("");

  const placeOrder = async () => {

    try {

      const response =
        await api.post(
          "orders/create/",
          {
            delivery_address:
              address
          }
        );

      const orderId =
        response.data.order_id;

      alert(
        "Order Created"
      );

      navigate(
        `/payment?orderId=${orderId}`
      );

    } catch (error) {

      console.log(error);

      alert(
        "Failed to create order"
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
        Checkout
      </h2>

      <textarea

        rows="5"

        cols="50"

        placeholder=
        "Delivery Address"

        value={address}

        onChange={(e)=>
          setAddress(
            e.target.value
          )
        }

      />

      <br />
      <br />

      <button
        onClick={placeOrder}
      >
        Place Order
      </button>

    </div>

  );
}

export default Checkout;