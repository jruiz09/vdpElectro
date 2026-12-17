import { Box, Typography, Zoom } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const PagoCompletoOverlay = ({ open }) => {
  if (!open) return null;

  return (
    <Zoom in={open}>
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          bgcolor: "rgba(0,0,0,0.6)",
          zIndex: 2000,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
        }}
      >
        <CheckCircleIcon sx={{ fontSize: 120, color: "#4caf50" }} />
        <Typography variant="h5" mt={2} fontWeight="bold">
          Pago completado
        </Typography>
      </Box>
    </Zoom>
  );
};

export default PagoCompletoOverlay;
