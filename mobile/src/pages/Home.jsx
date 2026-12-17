import { useEffect, useState, useMemo } from "react";
import {
  CircularProgress,
  Typography,
  TextField,
  Box,
  InputAdornment,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import MainLayout from "../layouts/MainLayout";
import CuotaCard from "../components/CuotaCard";
import RegistrarPagoDialog from "../components/RegistrarPagoDialog";
import { obtenerPagosPendientes } from "../api/pagosCobradores.api";
import UltimoPagoBanner from "../components/UltimoPagoBanner";

const Home = () => {
  const [cuotas, setCuotas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cuotaSeleccionada, setCuotaSeleccionada] = useState(null);
  const [busqueda, setBusqueda] = useState("");

  const cargarCuotas = async () => {
    try {
      setLoading(true);
      const data = await obtenerPagosPendientes();

      const cuotasCalculadas = data.map((cuota) => {
        const importeOriginal = Number(cuota.importeOriginal);
        const montoInteres = Number(cuota.montoInteres);
        const montoPagado = Number(cuota.montoPagado);

        const totalCuota = importeOriginal + montoInteres;
        const saldoPendiente = totalCuota - montoPagado;

        return {
          ...cuota,
          totalCuota,
          saldoPendiente,
        };
      });

      setCuotas(cuotasCalculadas);
    } catch (error) {
      console.error("Error cargando cuotas", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCuotas();
  }, []);

  const cuotasFiltradas = useMemo(() => {
    if (!busqueda) return cuotas;
    const texto = busqueda.toLowerCase();
    return cuotas.filter(
      (c) =>
        c.cliente.toLowerCase().includes(texto) ||
        String(c.numero).includes(texto)
    );
  }, [cuotas, busqueda]);

  return (
    <MainLayout title="Cuotas pendientes">
      <UltimoPagoBanner />

      <Box mb={2}>
        <TextField
          fullWidth
          placeholder="Buscar cliente o crédito…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {loading && <CircularProgress />}

      {!loading && cuotasFiltradas.length === 0 && (
        <Typography color="text.secondary" textAlign="center">
          No hay cuotas que coincidan con la búsqueda
        </Typography>
      )}

      {!loading &&
        cuotasFiltradas.map((cuota) => (
          <CuotaCard
            key={cuota.idPago}
            cuota={cuota}
            onPagar={setCuotaSeleccionada}
          />
        ))}

      <RegistrarPagoDialog
        open={!!cuotaSeleccionada}
        cuota={cuotaSeleccionada}
        onClose={() => setCuotaSeleccionada(null)}
        onSuccess={cargarCuotas}
      />
    </MainLayout>
  );
};

export default Home;
