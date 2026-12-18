// Solo cambia lo que se MUESTRA: la API y la base siguen usando "Crédito"/"PRESTAMO".
// No usar para comparar (p.tipo === "Credito" sigue igual).
const TIPOS = {
  "Crédito": "Producto",
  "Credito": "Producto",
  "Créditos": "Productos",
  "Creditos": "Productos",
  "Prestamo": "Producto",
  "Préstamo": "Producto",
  "PRESTAMO": "PRODUCTO",
};

export const etiquetaTipo = (tipo) => TIPOS[tipo] ?? tipo;
