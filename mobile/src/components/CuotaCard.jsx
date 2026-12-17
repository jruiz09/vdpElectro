import {
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Box,
  LinearProgress,
  Divider,
} from "@mui/material";
import PaymentIcon from "@mui/icons-material/Payment";

const estadoConfig = {
  Pendiente: { label: "Pendiente", color: "warning" },
  Parcial: { label: "Parcial", color: "info" },
};

const CuotaCard = ({ cuota, onPagar }) => {
  const capital = Number(cuota.importeOriginal);
  const interes = Number(cuota.montoInteres);
  const total = cuota.totalCuota;
  const pagado = Number(cuota.montoPagado);
  const restante = cuota.saldoPendiente;

  const porcentaje = total > 0 ? Math.round((pagado / total) * 100) : 0;
  const estado = estadoConfig[cuota.estadoCuota];

  return (
    <Card sx={{ mb: 2, borderRadius: 3, boxShadow: 3 }}>
      <CardContent>
        {/* HEADER */}
        <Box display="flex" justifyContent="space-between">
          <Typography fontWeight="bold">{cuota.cliente}</Typography>
          <Chip label={estado.label} color={estado.color} size="small" />
        </Box>

        <Typography variant="body2" color="text.secondary">
          {cuota.tipo} #{cuota.numero} · Cuota {cuota.cuota}
        </Typography>

        <Divider sx={{ my: 1.5 }} />

        {/* CAPITAL */}
        <Box display="flex" justifyContent="space-between">
          <Typography variant="body2">Cuota Original</Typography>
          <Typography>${capital.toLocaleString()}</Typography>
        </Box>

        {/* INTERÉS (solo si > 0) */}
        {interes > 0 && (
          <Box display="flex" justifyContent="space-between">
            <Typography variant="body2" color="warning.main">
              Interés
            </Typography>
            <Typography color="warning.main">
              ${interes.toLocaleString()}
            </Typography>
          </Box>
        )}

        <Divider sx={{ my: 1 }} />

        {/* TOTAL */}
        <Box display="flex" justifyContent="space-between">
          <Typography fontWeight="bold">Total</Typography>
          <Typography fontWeight="bold">
            ${total.toLocaleString()}
          </Typography>
        </Box>

        {/* PAGADO */}
        <Box display="flex" justifyContent="space-between">
          <Typography variant="body2" color="success.main">
            Pagado
          </Typography>
          <Typography color="success.main">
            ${pagado.toLocaleString()}
          </Typography>
        </Box>

        {/* RESTANTE */}
        <Box display="flex" justifyContent="space-between">
          <Typography variant="body2" color="error.main">
            Falta pagar
          </Typography>
          <Typography color="error.main" fontWeight="bold">
            ${restante.toLocaleString()}
          </Typography>
        </Box>

        {/* PROGRESO */}
        <Box mt={2}>
          <LinearProgress
            variant="determinate"
            value={porcentaje}
            sx={{ height: 8, borderRadius: 5 }}
          />
          <Typography variant="caption" textAlign="right">
            {porcentaje}% pagado
          </Typography>
        </Box>

        {/* BOTÓN */}
        <Button
          fullWidth
          variant="contained"
          startIcon={<PaymentIcon />}
          sx={{ mt: 2 }}
          onClick={() => onPagar(cuota)}
        >
          {cuota.estadoCuota === "Parcial"
            ? "Completar pago"
            : "Registrar pago"}
        </Button>
      </CardContent>
    </Card>
  );
};

export default CuotaCard;
