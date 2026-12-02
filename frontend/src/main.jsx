import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App";

import { BrowserRouter }
from "react-router-dom";

import {
  GoogleOAuthProvider
} from "@react-oauth/google";

import {
  AuthProvider
} from "./context/AuthContext";

ReactDOM.createRoot(
  document.getElementById("root")
).render(

  <BrowserRouter>

    <AuthProvider>

      <GoogleOAuthProvider
        clientId="439692463831-36juj5n1em74otsa3kkflibhnb4sbfdk.apps.googleusercontent.com"
      >

        <App />

      </GoogleOAuthProvider>

    </AuthProvider>

  </BrowserRouter>

);