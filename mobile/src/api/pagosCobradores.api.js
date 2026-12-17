import api from "./api";

export const obtenerPagosPendientes = async () => {
  const res = await api.get("/api/pagoscobradores/pendientes");
  return res.data;
};

export const actualizarPago = async (idPago, data) => {
  const res = await api.put(`/api/pagoscobradores/${idPago}`, data);
  return res.data;
};
