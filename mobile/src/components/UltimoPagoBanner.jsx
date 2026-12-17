import { useEffect, useState } from "react";
import { Alert, Box, Slide, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const UltimoPagoBanner = () => {
  const [pago, setPago] = useState(null);

  useEffect(() => {
    const data = localStorage.getItem("ultimoPago");
    if (data) setPago(JSON.parse(data));
  }, []);

  if (!pago) return null;

  return (
    <Slide direction="down" in mountOnEnter unmountOnExit>
      <Box sx={{ position: "sticky", top: 0, zIndex: 1200, mb: 2 }}>
        <Alert
          severity={pago.completo ? "success" : "info"}
          action={
            <IconButton
              size="small"
              onClick={() => {
                localStorage.removeItem("ultimoPago");
                setPago(null);
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          }
        >
          Último pago: <strong>{pago.cliente}</strong> · $
          {pago.monto.toLocaleString()}
        </Alert>
      </Box>
    </Slide>
  );
};

export default UltimoPagoBanner;
