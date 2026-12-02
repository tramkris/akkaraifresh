import { GoogleLogin } from "@react-oauth/google";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleGoogle = async (credentialResponse) => {
    try {
      if (!credentialResponse?.credential) {
        console.error("Google credential not received");
        return;
      }

      const response = await api.post("google-login/", {
        token: credentialResponse.credential,
      });

      console.log("Login Success", response.data);

      login(
        response.data.access,
        response.data.refresh,
        response.data.user
      );

      navigate("/", { replace: true });
    } catch (error) {
      console.error(
        "Google Login Error",
        error.response?.data || error.message || error
      );
    }
  };

  return (

    <div
      style={{
        display: "flex",
        justifyContent: "center",
        marginTop: "60px"
      }}
    >

      <div
        style={{
          width: "400px",
          padding: "30px",
          backgroundColor: "#fff",
          borderRadius: "10px",
          boxShadow:
            "0 2px 10px rgba(0,0,0,0.1)"
        }}
      >

        <h2
          style={{
            textAlign: "center",
            marginBottom: "25px"
          }}
        >
          Login
        </h2>

        <div
          style={{
            display: "flex",
            justifyContent: "center"
          }}
        >
          <GoogleLogin
            onSuccess={handleGoogle}
            width="300"
          />
        </div>

      </div>

    </div>

  );
}

export default Login;