import { useState } from "react";
import { AppBar, Toolbar, IconButton, Typography, Button, Link, Box, Drawer } from "@mui/material";
import { Menu as MenuIcon, Home as HomeIcon } from "@mui/icons-material";
import { Outlet, NavLink } from "react-router-dom";

import { useIsMobile } from "../hooks";

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          {
            useIsMobile() && <>
              <IconButton
                className="sidebar-toggle"
                color="inherit"
                edge="start"
                aria-label="menu"
              >
                <MenuIcon />
              </IconButton>
            </>
          }

          <Typography variant="h6">
            SentenceSweeper
          </Typography>
        </Toolbar>
      </AppBar>

      <div className="sidebar-main-container">
        <Sidebar open={sidebarOpen} />

        <main className="main">
          <Outlet />
        </main>
      </div>
    </Box>
  );
}

export function Sidebar({open = false}) {
  return (
    <Box className="sidebar" sx={{
      marginLeft: open ? 0 : -200,
    }}>
      Sidebar content sidebar content sidebar content sidebar content sidebar content sidebar content sidebar content
      {/*<Button component={NavLink} to="/">Home</Button>
      <Button component={NavLink} to="/about">About</Button>*/}
    </Box>
  );
}