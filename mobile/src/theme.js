import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#3B82F6",
    },
    background: {
      default: "#0F172A",
      paper: "#020617",
    },
  },
  shape: {
    borderRadius: 16,
  },
});

export default theme;
