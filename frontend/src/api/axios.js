import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/"
});

// Attach token if valid
api.interceptors.request.use(

  (config) => {

    const token =
      localStorage.getItem("token");

    if (
      token &&
      token !== "undefined" &&
      token !== "null"
    ) {

      config.headers.Authorization =
        `Bearer ${token}`;

    }

    return config;

  },

  (error) => {

    return Promise.reject(error);

  }

);

// Handle expired/invalid token
api.interceptors.response.use(

  (response) => response,

  (error) => {

    if (
      error.response?.status === 401
    ) {

      console.warn(
        "Invalid or expired token. Clearing session."
      );

      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      localStorage.removeItem("user");

    }

    return Promise.reject(error);

  }

);

export default api;