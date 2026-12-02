import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Cart() {

  const [cart, setCart] =
    useState(null);

  const navigate =
    useNavigate();

  useEffect(() => {

    loadCart();

  }, []);

  const loadCart = async () => {

    try {

      const response =
        await api.get("cart/");

      setCart(
        response.data
      );

    } catch (error) {

      console.error(error);
    }
  };

  const calculateTotal =
    () => {

      if (!cart?.items) {

        return 0;
      }

      return cart.items.reduce(

        (total, item) =>

          total +
          Number(item.line_total),

        0
      );
    };

  const proceedToCheckout =
    () => {

      navigate("/address");
    };

  const decreaseQty = async (productId) => {

    try {

      await api.post(
        "cart/decrease/",
        {
          product_id: productId
        }
      );

      loadCart();

      window.dispatchEvent(
        new Event("cartUpdated")
      );

    } catch (error) {

      console.error(error);

    }

  };

const removeItem = async (
    productId
  ) => {

    try {

      await api.post(
        "cart/remove/",
        {
          product_id: productId
        }
      );

      loadCart();

      window.dispatchEvent(
        new Event("cartUpdated")
      );

    } catch (error) {

      console.error(error);

    }

  };

  const increaseQty = async (productId) => {

    try {

      await api.post(
        "cart/increase/",
        {
          product_id: productId
        }
      );

      window.dispatchEvent(
        new Event("cartUpdated")
      );

      loadCart();

    } catch (error) {

      console.error(error);
    }

  };

  return (

    <div
      style={{
        padding: "20px"
      }}
    >

      <h2>
        🛒 My Cart
      </h2>

      {

        cart?.items?.length > 0

        ? (

          <>

            {
              [...cart.items]
                .sort((a, b) => a.id - b.id)
                .map((item) => (

                  <div

                    key={item.id}

                    style={{
                      border:
                        "1px solid #ddd",

                      padding:
                        "15px",

                      marginBottom:
                        "10px",

                      borderRadius:
                        "8px"
                    }}
                  >

                    <h3>
                      {item.product_name}
                    </h3>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px"
                      }}
                    >

                      <button
                        onClick={() =>
                          decreaseQty(
                            typeof item.product === "object"
                              ? item.product.id
                              : item.product
                          )
                        }
                      >
                        -
                      </button>

                      <strong>
                        {item.quantity}
                      </strong>

                      <button
                        onClick={() =>
                          increaseQty(
                            typeof item.product === "object"
                              ? item.product.id
                              : item.product
                          )
                        }
                      >
                        +
                      </button>

                    </div>

                    <p>
                      Amount:
                      ₹
                      {item.line_total}
                    </p>

                  </div>

                )

              )

            }

            <hr />

            <h3>

              Total:

              {" "}

              ₹

              {

                calculateTotal()

              }

            </h3>

            <button

              onClick={
                proceedToCheckout
              }

              style={{

                backgroundColor:
                  "#5E9400",

                color:
                  "white",

                padding:
                  "12px 20px",

                border:
                  "none",

                cursor:
                  "pointer",

                borderRadius:
                  "5px",

                fontSize:
                  "16px"
              }}
            >

              Proceed To Checkout

            </button>

          </>

        )

        : (

          <h3>
            Cart is Empty
          </h3>

        )

      }

    </div>

  );

}

export default Cart;