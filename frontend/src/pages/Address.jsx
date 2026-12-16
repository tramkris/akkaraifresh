import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

function Address() {

  const navigate = useNavigate();

  const [addresses, setAddresses] =
    useState([]);

  const [editingId, setEditingId] =
    useState(null);

  const [form, setForm] = useState({
    name: "",
    mobile: "",
    house_no: "",
    street: "",
    city: "",
    pincode: ""
  });

  useEffect(() => {

    loadAddresses();

  }, []);

  const loadAddresses = async () => {

    try {

      const response =
        await api.get("addresses/");

      setAddresses(response.data);

    } catch (error) {

      console.error(error);

    }

  };

  const getCurrentLocation = () => {

    if (!navigator.geolocation) {

      alert(
        "Geolocation is not supported"
      );

      return;

    }

    navigator.geolocation.getCurrentPosition(

      async (position) => {

        try {

          const lat =
            position.coords.latitude;

          const lon =
            position.coords.longitude;

          const response =
            await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
            );

          const data =
            await response.json();

          const address =
            data.address || {};

          setForm((prev) => ({

            ...prev,

              street:
              address.suburb ||
              address.neighbourhood ||
              address.residential ||
              address.road ||
              "",

            city:
              address.city ||
              address.town ||
              address.village ||
              address.municipality ||
              "",

            pincode:
              address.postcode || ""

          }));

        } catch (error) {

          console.error(error);

          alert(
            "Unable to fetch address"
          );

        }

      },

      (error) => {

        console.error(error);

        alert(
          "Location access denied"
        );

      }

    );

  };

  const saveAddress = async () => {

    const allowedPincodes = [
      "600119"
    ];

    if (
      !allowedPincodes.includes(
        form.pincode
      )
    ) {

      alert(
        "Sorry, delivery is currently available only for Pincode (Sholinganallur) 600119."
      );

      return;

    }

    try {

      if (editingId) {

        await api.put(

          `addresses/update/${editingId}/`,

          form

        );

      } else {

        await api.post(
          "addresses/",
          form
        );

      }

      setEditingId(null);

      setForm({

        name: "",
        mobile: "",
        house_no: "",
        street: "",
        city: "",
        pincode: ""

      });

      loadAddresses();

    } catch (error) {

      console.log(
        error.response?.data
      );

      console.error(error);

      alert(
        "Unable to save address"
      );

    }

  };

  const deleteAddress =
    async (id) => {

      try {

        await api.delete(
          `addresses/${id}/`
        );

        loadAddresses();

      } catch (error) {

        console.error(error);

      }

    };

  const editAddress =
    (address) => {

      setEditingId(
        address.id
      );

      setForm({

        name:
          address.name,

        mobile:
          address.mobile,

        house_no:
          address.house_no,

        street:
          address.street,

        city:
          address.city,

        pincode:
          address.pincode

      });

    };

  const selectAddress =
    (address) => {

      localStorage.setItem(
        "delivery_address",
        JSON.stringify(address)
      );

      navigate("/payment");

    };

  return (

    <div>

      <h2>
        Delivery Address
      </h2>

      <div
        style={{
          backgroundColor: "#FFF3CD",
          color: "#856404",
          padding: "12px",
          borderRadius: "8px",
          marginBottom: "20px",
          border: "1px solid #FFE69C"
        }}
      >
        📍 Currently delivering only to
        Pincode (Sholinganallur) <strong> 600119</strong>.
      </div>

      <button
        onClick={getCurrentLocation}
        style={{
          backgroundColor: "#5E9400",
          color: "white",
          border: "none",
          padding: "10px 15px",
          borderRadius: "5px",
          cursor: "pointer"
        }}
      >
        📍 Use Current Location
      </button>

      <br /><br />

      <input
        placeholder="Name"
        value={form.name}
        onChange={(e) =>
          setForm({
            ...form,
            name: e.target.value
          })
        }
      />

      <br /><br />

      <input
        placeholder="Mobile"
        value={form.mobile}
        onChange={(e) =>
          setForm({
            ...form,
            mobile: e.target.value
          })
        }
      />

      <br /><br />

      <input
        placeholder="House / Flat No"
        value={form.house_no}
        onChange={(e) =>
          setForm({
            ...form,
            house_no:
              e.target.value
          })
        }
      />

      <br /><br />

      <textarea
        rows="4"
        placeholder="Street / Area"
        value={form.street}
        onChange={(e) =>
          setForm({
            ...form,
            street:
              e.target.value
          })
        }
        style={{
          width: "100%"
        }}
      />

      <br /><br />

      <input
        placeholder="City"
        value={form.city}
        onChange={(e) =>
          setForm({
            ...form,
            city:
              e.target.value
          })
        }
      />

      <br /><br />

      <input
        placeholder="Pincode"
        value={form.pincode}
        onChange={(e) =>
          setForm({
            ...form,
            pincode:
              e.target.value
          })
        }
      />

      <br /><br />

      <button
        onClick={
          saveAddress
        }
      >
        {
          editingId
            ? "Update Address"
            : "Save Address"
        }
      </button>

      <hr />

      <h3>
        Saved Addresses
      </h3>

      {

        addresses.map(
          (address) => (

            <div
              key={address.id}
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

              <h4>
                {address.name}
              </h4>

              <p>
                {address.house_no}
              </p>

              <p>
                {address.street}
              </p>

              <p>
                {address.city}
                {" - "}
                {address.pincode}
              </p>

              <button
                onClick={() =>
                  selectAddress(
                    address
                  )
                }
              >
                Deliver Here
              </button>

              {" "}

              <button
                onClick={() =>
                  editAddress(
                    address
                  )
                }
              >
                Edit
              </button>

              {" "}

              <button
                onClick={() =>
                  deleteAddress(
                    address.id
                  )
                }
              >
                Delete
              </button>

            </div>

          )
        )

      }

    </div>

  );

}

export default Address;