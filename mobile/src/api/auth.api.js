import api from "./api";

export const login = async (mail, password) => {
  const response = await api.post("/api/usuarios/login", {
    mail,
    password,
  });

  return response.data;
};
