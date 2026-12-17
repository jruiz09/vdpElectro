import React, { useEffect, useState } from "react";
import {
  Card,
  Button,
  Table,
  Container,
  Row,
  Col,
  Form,
  Spinner,
  Badge,
} from "react-bootstrap";
import axios from "axios";
import API from "../utils/api";
import swal from "sweetalert";

const SupervisorPagos = () => {
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtroCobrador, setFiltroCobrador] = useState("");
  const [filtroProcesado, setFiltroProcesado] = useState("Pendiente");

  // ================================
  // CARGAR PAGOS
  // ================================
  const cargarPagos = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API.urlAPI}pagoscobradores`);
      setPagos(res.data);
    } catch (error) {
      swal("Error", "No se pudieron cargar los pagos", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarPagos();
  }, []);

  // ================================
  // ESTADO VISUAL
  // ================================
  const obtenerEstadoPago = (p) => {
    if (p.procesado === 1) {
      return { label: "Procesado", variant: "success" };
    }

    if (
      Number(p.montoPagado) > 0 &&
      Number(p.montoPagado) < Number(p.importeOriginal)
    ) {
      return { label: "Parcial", variant: "warning", text: "dark" };
    }

    return { label: "Pendiente", variant: "danger" };
  };

  // ================================
  // FILTROS
  // ================================
  const pagosFiltrados = pagos.filter((p) => {
    const coincideCobrador =
      filtroCobrador.trim() === "" ||
      (p.cobrador || "")
        .toLowerCase()
        .includes(filtroCobrador.toLowerCase());

    const esPendiente = Number(p.montoPagado) === 0 && p.procesado === 0;
    const esParcial =
      Number(p.montoPagado) > 0 &&
      Number(p.montoPagado) < Number(p.importeOriginal) &&
      p.procesado === 0;
    const esProcesado = p.procesado === 1;

    let coincideEstado = true;

    switch (filtroProcesado) {
  case "pendientes":
    coincideEstado = esPendiente;
    break;

  case "parciales":
    coincideEstado = esParcial;
    break;

  case "pendientes_parciales":
    coincideEstado = esPendiente || esParcial;
    break;

  case "procesados":
    coincideEstado = esProcesado;
    break;

  case "todos":
  default:
    coincideEstado = true;
}


    return coincideCobrador && coincideEstado;
  });

  // ================================
  // TOTALES
  // ================================
  const totalPendientes = pagos.filter(
    (p) => p.procesado === 0 && Number(p.montoPagado) === 0
  ).length;

  const totalParciales = pagos.filter(
    (p) =>
      p.procesado === 0 &&
      Number(p.montoPagado) > 0 &&
      Number(p.montoPagado) < Number(p.importeOriginal)
  ).length;

  const totalProcesados = pagos.filter((p) => p.procesado === 1).length;

  // ================================
  // ELIMINAR PAGO
  // ================================
  const eliminarPago = async (pago) => {
    console.log("Eliminar ," , pago)
    if (pago.procesado === 1) {
      swal(
        "Acción no permitida",
        "No se puede eliminar un pago procesado",
        "warning"
      );
      return;
    }

    const confirm = await swal({
      title: "¿Eliminar pago?",
      text: "Esta acción no se puede deshacer",
      icon: "warning",
      buttons: true,
      dangerMode: true,
    });

    if (!confirm) return;

    try {
      await axios.delete(
        `${API.urlAPI}pagoscobradores/${pago.idPago}`
      );
      swal("Eliminado", "El pago fue eliminado correctamente", "success");
      cargarPagos();
    } catch (error) {
      console.error(error);
      swal("Error", "No se pudo eliminar el pago", "error");
    }
  };

  // ================================
  // SINCRONIZAR
  // ================================
  const sincronizarPagos = async () => {
    const pendientes = pagos.filter((p) => p.procesado === 0);

    if (pendientes.length === 0) {
      swal("Sin registros", "No hay pagos pendientes", "info");
      return;
    }

    const confirm = await swal({
      title: "¿Procesar pagos?",
      text: `Se impactarán ${pendientes.length} pagos`,
      icon: "warning",
      buttons: true,
    });

    if (!confirm) return;

    try {
      setLoading(true);
      await axios.post(`${API.urlAPI}pagoscobradores/sincronizar`);
      swal("Éxito", "Pagos procesados correctamente", "success");
      cargarPagos();
    } catch (error) {
      swal("Error", "No se pudieron procesar los pagos", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <br />

      <Card>
        <Card.Header style={{ background: "#005187", color: "white" }}>
          <h3>Control de Pagos – Supervisor</h3>
        </Card.Header>

        <Card.Body>
          {/* RESUMEN */}
          <Row className="mb-3 text-center">
            <Col>
              <Badge bg="danger">Pendientes: {totalPendientes}</Badge>
            </Col>
            <Col>
              <Badge bg="warning" text="dark">
                Parciales: {totalParciales}
              </Badge>
            </Col>
            <Col>
              <Badge bg="success">Procesados: {totalProcesados}</Badge>
            </Col>
          </Row>

          {/* FILTROS */}
          <Row className="mb-3">
            <Col md={4}>
              <Form.Label>Cobrador</Form.Label>
              <Form.Control
                placeholder="Filtrar por cobrador..."
                value={filtroCobrador}
                onChange={(e) => setFiltroCobrador(e.target.value)}
              />
            </Col>

            <Col md={4}>
              <Form.Label>Estado</Form.Label>
              <Form.Select
                value={filtroProcesado}
                onChange={(e) => setFiltroProcesado(e.target.value)}
              >
                <option value="pendientes">Pendientes</option>
                <option value="parciales">Parciales</option>
                <option value="pendientes_parciales">
                  Pendientes y Parciales
                </option>
                <option value="procesados">Procesados</option>
                <option value="todos">Todos</option>
              </Form.Select>
            </Col>

            <Col
              md={4}
              className="d-flex align-items-end justify-content-center"
            >
              <Button
                variant="success"
                onClick={sincronizarPagos}
                disabled={loading}
              >
                {loading ? "Procesando..." : "Sincronizar Pagos Pendientes"}
              </Button>
            </Col>
          </Row>

          {/* TABLA */}
          <Table striped bordered hover responsive>
            <thead>
              <tr style={{ background: "#5589c4", color: "white" }}>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Número</th>
                <th>Cuota</th>
                <th>Cliente</th>
                <th>Importe</th>
                <th>Pagado</th>
                <th>Medio Pago</th>
                <th>Observaciones</th>
                <th>Cobrador</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {pagosFiltrados.map((p) => {
                const estado = obtenerEstadoPago(p);

                return (
                  <tr key={p.id}>
                    <td>
                      {p.fechaPago
                        ? new Date(p.fechaPago).toLocaleDateString("es-AR")
                        : "-"}
                    </td>
                    <td>{p.tipo}</td>
                    <td>{p.numero}</td>
                    <td>{p.cuota}</td>
                    <td>{p.cliente}</td>
                    <td>
                      ${Number(p.importeOriginal).toLocaleString("es-AR")}
                    </td>
                    <td>
                      ${Number(p.montoPagado).toLocaleString("es-AR")}
                    </td>
                    <td>{p.medioPago || "-"}</td>
                    <td>{p.observaciones || "-"}</td>
                    <td>{p.cobrador}</td>
                    <td>
                      <Badge bg={estado.variant} text={estado.text || "white"}>
                        {estado.label}
                      </Badge>
                    </td>
                    <td className="text-center">
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={p.procesado === 1}
                        onClick={() => eliminarPago(p)}
                      >
                        🗑️
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>

          {pagosFiltrados.length === 0 && (
            <p className="text-center text-muted">No hay registros.</p>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default SupervisorPagos;
