import { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Box,
  Paper,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  Home as HomeIcon,
  Info as InfoIcon,
  Login as LoginIcon,
} from "@mui/icons-material";
import { Outlet, NavLink } from "react-router-dom";
import Logo from "../components/Logo";

import { useIsMobile } from "../hooks/hooks";

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isMobile = useIsMobile();

  return (
    <Box sx={{flexGrow: 1}}>
      <AppBar sx={{position: "sticky", zIndex: 3}}>
        <Toolbar>
          {isMobile && (
            <>
              <IconButton
                size="large"
                color="inherit"
                edge="start"
                aria-label="menu"
                onClick={() => setSidebarOpen((prev) => !prev)}
                sx={{marginRight: 1}}
              >
                {sidebarOpen ? <CloseIcon /> : <MenuIcon />}
              </IconButton>
            </>
          )}

          <Logo isMobile={isMobile} />
        </Toolbar>
      </AppBar>

      <Box className="sidebar-main-container">
        {isMobile && sidebarOpen && (
          <Box
            className="sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            sx={{zIndex: 2}}
          ></Box>
        )}

        <Sidebar open={sidebarOpen} isMobile={isMobile} onNavigate={() => setSidebarOpen(false)} />

        <Box className="main">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export function Sidebar({ open = false, isMobile = false, onNavigate = () => {} }) {
  return (
    <Paper
      className="sidebar"
      sx={{
        left: open || !isMobile ? 0 : -200,
        zIndex: 2
      }}
    >
      {[
        [HomeIcon, "Home", "/"],
        [InfoIcon, "About", "/about"],
        [LoginIcon, "Login", "/login"],
      ].map((loc, i) => {
        const CurrentItemIcon = loc[0];

        return (
          <ListItemButton key={i} component={NavLink} to={loc[2]} onClick={onNavigate}>
            <ListItemIcon><CurrentItemIcon color="primary" /></ListItemIcon>
            <ListItemText primary={loc[1]} />
          </ListItemButton>
        );
      })}
    </Paper>
  );
}
