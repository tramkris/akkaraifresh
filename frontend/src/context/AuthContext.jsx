import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {

  const [isLoggedIn, setIsLoggedIn] =
    useState(false);

  const [user, setUser] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    const token =
      localStorage.getItem("token");

    const userData =
      localStorage.getItem("user");

    if (token) {

      setIsLoggedIn(true);

      if (userData) {

        setUser(
          JSON.parse(userData)
        );
      }
    }

    setLoading(false);

  }, []);

  const login = (
    accessToken,
    refreshToken,
    userInfo
  ) => {

    localStorage.setItem(
      "token",
      accessToken
    );

    localStorage.setItem(
      "refresh",
      refreshToken
    );

    localStorage.setItem(
      "user",
      JSON.stringify(userInfo)
    );

    setUser(userInfo);

    setIsLoggedIn(true);
  };

  const logout = () => {

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "refresh"
    );

    localStorage.removeItem(
      "user"
    );

    setUser(null);

    setIsLoggedIn(false);
  };

  return (

    <AuthContext.Provider
      value={{
        isLoggedIn,
        user,
        loading,
        login,
        logout
      }}
    >

      {children}

    </AuthContext.Provider>

  );
}

export function useAuth() {

  return useContext(
    AuthContext
  );
}