import React, { useState } from "react";
import {
  Card,
  Button,
  Form,
  Table,
  Container,
  Row,
  Col,
  Spinner,
} from "react-bootstrap";
import axios from "axios";
import API from "../utils/api";
import swal from "sweetalert";
import { FaTrashAlt } from "react-icons/fa";
import * as XLSX from "xlsx";

const GeneradorDeConsulta = () => {
  const [tipo, setTipo] = useState("");
  const [estado, setEstado] = useState("Pendiente");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [resultados, setResultados] = useState([]);
  const [loading, setLoading] = useState(false);
  // =============================
  // CONSULTA
  // =============================
  const ejecutarConsulta = async () => {
    try {
      setLoading(true);

      const params = {
        tipo,
        estado,
        fechaDesde: fechaDesde || undefined,
        fechaHasta: fechaHasta || undefined,
      };

      const res = await axios.get(
        `${API.urlAPI}generador/CuotasGenerales`,
        { params }
      );

      setResultados(res.data || []);
    } catch (err) {
      swal("Error", "No se pudo ejecutar la consulta", "error");
    } finally {
      setLoading(false);
    }
  };

  // =============================
  // ELIMINAR CUOTA DE LA LISTA
  // =============================
  const quitarCuota = (idCuota) => {
    setResultados((prev) =>
      prev.filter((r) => r.idCuota !== idCuota)
    );
  };

  // =============================
  // TOTAL
  // =============================
  const calcularTotal = () =>
    resultados.reduce(
      (acc, r) => acc + Number(r.importe || 0),
      0
    );

  // =============================
  // EXPORTAR EXCEL
  // =============================
  const exportarExcel = () => {
    if (!resultados.length) {
      swal("Sin datos", "No hay información para exportar", "warning");
      return;
    }

    const data = resultados.map((r) => ({
      "Fecha de Pago": r.fechaPago
        ? new Date(r.fechaPago).toLocaleDateString("es-AR", { timeZone: "UTC" })
        : "",
      "Fecha de Vencimiento": r.fechaVencimiento
        ? new Date(r.fechaVencimiento).toLocaleDateString("es-AR", {
            timeZone: "UTC",
          })
        : "",
      Tipo: r.tipo,
      Número: r.numero,
      Cuota: r.cuota,
      Cliente: r.cliente,
      Estado: r.estado,
      Importe: r.importe,
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Cuotas");

    XLSX.writeFile(
      workbook,
      `Cuotas_${fechaDesde || "inicio"}_${fechaHasta || "fin"}.xlsx`
    );
  };

  // =============================
  // REGISTRAR CONSULTA
  // =============================
  const guardarConsulta = async () => {
    if (!resultados.length) {
      swal("Sin datos", "No hay cuotas para registrar", "warning");
      return;
    }

    const confirm = await swal({
      title: "¿Registrar pagos?",
      text: "Se registrarán estas cuotas como pendientes.",
      icon: "warning",
      buttons: true,
    });

    if (!confirm) return;

    try {
      setLoading(true);

      await axios.post(
        `${API.urlAPI}pagoscobradores/registrar-multiples`,
        { cuotas: resultados }
      );

      swal("Éxito", "Pagos registrados correctamente", "success");
    } catch (error) {
      swal("Error", "No se pudieron registrar los pagos", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <br />
      <Card>
        <Card.Header style={{ background: "#005187", color: "white" }}>
          <h3>Generador de Consulta de Cuotas</h3>
        </Card.Header>

        <Card.Body>
          {/* FILTROS */}
          <Row className="mb-3">
            <Col md={3}>
              <Form.Label>Tipo</Form.Label>
              <Form.Select value={tipo} onChange={(e) => setTipo(e.target.value)}>
                <option value="">Créditos + Ventas</option>
                <option value="prestamo">Créditos</option>
                <option value="venta">Ventas</option>
              </Form.Select>
            </Col>

            <Col md={3}>
              <Form.Label>Estado</Form.Label>
              <Form.Select value={estado} onChange={(e) => setEstado(e.target.value)}>
                <option>Pendiente</option>
                <option>Atrasado</option>
                <option>Proximo a vencer</option>
                <option>Todos</option>
              </Form.Select>
            </Col>

            <Col md={3}>
              <Form.Label>Desde</Form.Label>
              <Form.Control
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
              />
            </Col>

            <Col md={3}>
              <Form.Label>Hasta</Form.Label>
              <Form.Control
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
              />
            </Col>
          </Row>

          <div className="text-center mb-4">
            <Button onClick={ejecutarConsulta} disabled={loading}>
              {loading ? "Consultando..." : "Ejecutar consulta"}
            </Button>
          </div>

          {/* TABLA */}
          {resultados.length > 0 && (
            <>
              <Table striped bordered hover responsive>
                <thead>
                  <tr style={{ background: "#5589c4", color: "white" }}>
                    <th>Fecha Pago</th>
                    <th>Fecha Venc.</th>
                    <th>Tipo</th>
                    <th>Número</th>
                    <th>Cuota</th>
                    <th>Cliente</th>
                    <th>Estado</th>
                    <th>Importe</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {resultados.map((r) => (
                    <tr key={r.idCuota}>
                      <td>{r.fechaPago ? new Date(r.fechaPago).toLocaleDateString("es-AR") : "-"}</td>
                      <td>{r.fechaVencimiento ? new Date(r.fechaVencimiento).toLocaleDateString("es-AR") : "-"}</td>
                      <td>{r.tipo}</td>
                      <td>{r.numero}</td>
                      <td>{r.cuota}</td>
                      <td>{r.cliente}</td>
                      <td>{r.estado}</td>
                      <td>${Number(r.importe).toLocaleString("es-AR")}</td>
                      <td className="text-center">
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => quitarCuota(r.idCuota)}
                        >
                          <FaTrashAlt />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              <div className="text-end fw-bold">
                Total: ${calcularTotal().toLocaleString("es-AR")}
              </div>

              <div className="text-center mt-3 d-flex justify-content-center gap-3">
                <Button variant="success" onClick={guardarConsulta}>
                  Generar registros de cobros
                </Button>
                <Button variant="outline-success" onClick={exportarExcel}>
                  Exportar a Excel
                </Button>
              </div>
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default GeneradorDeConsulta;
