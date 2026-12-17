import { Box, Toolbar } from "@mui/material";
import AppBarMobile from "../components/AppBarMobile";

const MainLayout = ({ title, children }) => {
  return (
    <Box>
      <AppBarMobile title={title} />

      {/* Espacio debajo del AppBar */}
      <Toolbar />

      <Box p={2}>
        {children}
      </Box>
    </Box>
  );
};

export default MainLayout;
