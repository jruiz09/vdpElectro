import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Stack,
  MenuItem,
  Snackbar,
  Alert,
  Box,
  LinearProgress,
  Fade,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import InfoIcon from "@mui/icons-material/Info";
import { useEffect, useState } from "react";
import { actualizarPago } from "../api/pagosCobradores.api";

const mediosPago = [
  { value: "Efectivo", label: "Efectivo" },
  { value: "Transferencia", label: "Transferencia" },
];

const vibrar = (pattern = [40]) => {
  if (navigator.vibrate) navigator.vibrate(pattern);
};

const RegistrarPagoDialog = ({ open, onClose, cuota, onSuccess }) => {
  const [monto, setMonto] = useState("");
  const [medioPago, setMedioPago] = useState("");
  const [observaciones, setObservaciones] = useState("");
  const [loading, setLoading] = useState(false);
  const [progreso, setProgreso] = useState(0);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
    icon: null,
  });

  // =========================
  // 🔢 CÁLCULOS REALES
  // =========================
  const capital = Number(cuota?.importeOriginal || 0);
  const interes = Number(cuota?.montoInteres || 0);
  const totalReal = capital + interes;

  const pagadoActual = Number(cuota?.montoPagado || 0);
  const restanteReal = Math.max(totalReal - pagadoActual, 0);

  useEffect(() => {
    if (!cuota) return;

    setMonto("");
    setMedioPago("");
    setObservaciones("");

    setProgreso(totalReal > 0 ? (pagadoActual / totalReal) * 100 : 0);
  }, [cuota, totalReal, pagadoActual]);

  if (!cuota) return null;

  // =========================
  // ✅ CONFIRMAR PAGO
  // =========================
  const handleConfirmar = async () => {
    const montoNum = Number(monto);
    if (!montoNum || !medioPago) return;
    if (montoNum > restanteReal) return;

    const nuevoTotalPagado = pagadoActual + montoNum;
    const esPagoTotal = nuevoTotalPagado >= totalReal;

    try {
      setLoading(true);

      await actualizarPago(cuota.idPago, {
        montoPagado: montoNum, // ✅ ACUMULADO
        estadoCuota: esPagoTotal ? "Pagada" : "Parcial",
        procesado: esPagoTotal ? 1 : 0,
        medioPago,
        observaciones,
      });

      vibrar(esPagoTotal ? [60, 30, 60] : [40]);

      localStorage.setItem(
        "ultimoPago",
        JSON.stringify({
          cliente: cuota.cliente,
          credito: cuota.numero,
          monto: montoNum,
          completo: esPagoTotal,
          fecha: new Date().toISOString(),
        })
      );

      setSnackbar({
        open: true,
        message: esPagoTotal
          ? "Pago total registrado (capital + interés)"
          : "Pago parcial registrado",
        severity: esPagoTotal ? "success" : "info",
        icon: esPagoTotal ? <CheckCircleIcon /> : <InfoIcon />,
      });

      onSuccess();
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} fullWidth>
        <DialogTitle>Registrar pago</DialogTitle>

        <DialogContent>
          <Typography fontWeight={700}>{cuota.cliente}</Typography>
          <Typography variant="body2" color="text.secondary" mb={2}>
            {cuota.tipo} #{cuota.numero} · Cuota {cuota.cuota}
          </Typography>

          <Box mb={2}>
            <Typography>Capital: ${capital.toLocaleString()}</Typography>

            {interes > 0 && (
              <Typography color="warning.main">
                Interés: ${interes.toLocaleString()}
              </Typography>
            )}

            <Typography fontWeight="bold">
              Total real: ${totalReal.toLocaleString()}
            </Typography>

            <Typography color="success.main">
              Pagado: ${pagadoActual.toLocaleString()}
            </Typography>

            <Typography color="error.main" fontWeight="bold">
              Restante: ${restanteReal.toLocaleString()}
            </Typography>

            <Fade in>
              <LinearProgress
                variant="determinate"
                value={progreso}
                sx={{ mt: 1, height: 8, borderRadius: 5 }}
              />
            </Fade>
          </Box>

          <Stack spacing={2}>
            <TextField
              label="Monto a pagar"
              type="number"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              inputProps={{ min: 1, max: restanteReal }}
              fullWidth
            />

            <Button variant="outlined" onClick={() => setMonto(restanteReal)}>
              Pagar todo (${restanteReal.toLocaleString()})
            </Button>

            <TextField
              select
              label="Medio de pago"
              value={medioPago}
              onChange={(e) => setMedioPago(e.target.value)}
              fullWidth
            >
              {mediosPago.map((op) => (
                <MenuItem key={op.value} value={op.value}>
                  {op.label}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Observaciones"
              multiline
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              fullWidth
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose}>Cancelar</Button>
          <Button
            variant="contained"
            onClick={handleConfirmar}
            disabled={loading}
          >
            {loading ? "Registrando..." : "Confirmar pago"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={2200}>
        <Alert
          icon={snackbar.icon}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

export default RegistrarPagoDialog;
