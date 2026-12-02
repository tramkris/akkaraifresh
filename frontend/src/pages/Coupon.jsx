import { useState } from "react";
import api from "../api/axios";

function Coupon() {

  const [orderId,
         setOrderId]
         = useState("");

  const [couponCode,
         setCouponCode]
         = useState("");

  const applyCoupon =
  async () => {

    const response =
      await api.post(
        "coupons/apply/",
        {
          order_id:
          orderId,

          coupon_code:
          couponCode
        }
      );

    alert(
      JSON.stringify(
        response.data
      )
    );
  };

  return (

    <div>

      <h2>Apply Coupon</h2>

      <input
        placeholder="Order Id"
        onChange={(e)=>
          setOrderId(
            e.target.value
          )}
      />

      <br/><br/>

      <input
        placeholder="Coupon"
        onChange={(e)=>
          setCouponCode(
            e.target.value
          )}
      />

      <br/><br/>

      <button
        onClick={
          applyCoupon
        }
      >
        Apply
      </button>

    </div>

  );
}

export default Coupon;