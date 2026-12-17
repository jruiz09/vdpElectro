import { createContext, useState, useEffect } from "react";
import { login as loginApi } from "../api/auth.api";
import { suscribirseAPush } from "../utils/push";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(
    JSON.parse(localStorage.getItem("usuario")) || null
  );

  const login = async (mail, password) => {
    const data = await loginApi(mail, password);
    setUsuario(data);
    localStorage.setItem("usuario", JSON.stringify(data));
    return data;
  };

  const logout = () => {
    setUsuario(null);
    localStorage.removeItem("usuario");
  };

  const isAuthenticated = !!usuario?.token;

  // 🔔 SUSCRIPCIÓN PUSH AUTOMÁTICA
  useEffect(() => {
    if (usuario?.id) {
      suscribirseAPush(usuario.id);
    }
  }, [usuario]);

  return (
    <AuthContext.Provider
      value={{ usuario, login, logout, isAuthenticated }}
    >
      {children}
    </AuthContext.Provider>
  );
};
