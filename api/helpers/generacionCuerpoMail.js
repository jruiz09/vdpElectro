import { formatearFecha } from "./helpers.js"
export const generarCuerpoMail = (datosEmail)=>{
    const styled = `<head>
    <style>
      body {
        font-family: Arial, sans-serif;
        color: #333;
        padding: 20px;
      }
      h1 {
        font-size: 24px;
        font-weight: bold;
        margin-top: 0;
      }
      p {
        margin-bottom: 20px;
      }
      table {
        border-collapse: collapse;
        margin-bottom: 20px;
        width: 100%;
      }
      th, td {
        border: 1px solid #999;
        padding: 10px;
        text-align: left;
      }
      th {
        background-color: #eee;
      }
    </style>
  </head>`

    const cabeceraTabla = `<body>
  <h1>Nuevo prestamo generado</h1>
  <p>Hola! gracias por confiar en nosotros. 
  A continuación le enviamos el detalle de su prestamo.</p>
  <table>
    <thead>
      <tr>
        <th>ID Prestamo</th>
        <th>N° Cuota</th>
        <th>Valor de Cuota</th>
        <th>Fecha de Pago</th>
      </tr>
    </thead>
    <tbody>`

    const detalleTabla = `${datosEmail.detallePrestamo.map(detalle => {
        return `
            <tr>
                <td>${detalle.IdPrestamo}</td>
                <td>${detalle.Cuota}</td>
                <td>${detalle.CuotaOriginal}</td>
                <td>${formatearFecha(detalle.FechaPago)}</td>
               
            </tr>
        `;
    }).join('')}`
    
    const restoCuerpo = `</tbody>
                    </table>
                </body>`


return `${styled} ${cabeceraTabla} ${detalleTabla} ${restoCuerpo}`
}

