/*
  Layout.jsx
  This file provides a template for each page in the application and provides the app bar, the sidebar and restrictions on the content itself
*/

import { useState, useId, useRef } from "react";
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
  Button,
  Avatar,
  Menu,
  MenuItem,
  Stack,
  Divider,
  useTheme,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Close as CloseIcon,
  Home as HomeIcon,
  Info as InfoIcon,
  Login as LoginIcon,
  Logout as LogoutIcon,
  ManageSearch as ManageSearchIcon,
} from "@mui/icons-material";
import { Outlet, NavLink } from "react-router-dom";
import Logo from "../components/Logo";
import { useAPIContext } from "../hooks/apiContext";

import { useIsMobile } from "../hooks/isMobile";

// small helper component to display the avatar in the top right and a dropdown menu for logging out
function AvatarMenu() {
  const api = useAPIContext();

  const avatarRef = useRef();

  const [open, setOpen] = useState(false);

  const menuId = useId();

  // the first character of the user's username, used in the avatar circle
  const userLetter = api.session.username[0].toUpperCase();

  function closeMenu() {
    setOpen(false);
  }

  return (
    <>
      <IconButton
        onClick={() => setOpen((open) => !open)}
        aria-controls={open ? menuId : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        ref={avatarRef}
      >
        <TextAvatar>{userLetter}</TextAvatar>
      </IconButton>

      <Menu open={open} onClose={closeMenu} anchorEl={avatarRef.current}>
        <MenuItem sx={{ pointerEvents: "none" }}>
          <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
            <ListItemIcon>
              <TextAvatar>{userLetter}</TextAvatar>
            </ListItemIcon>

            <ListItemText>{api.session.username}</ListItemText>
          </Stack>
        </MenuItem>

        <Divider />

        <MenuItem
          onClick={() => {
            api.logout();

            closeMenu();
          }}
        >
          <ListItemIcon>
            <LogoutIcon />
          </ListItemIcon>

          <ListItemText>Logout</ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}

function TextAvatar({ sx, ...props }) {
  const theme = useTheme();

  return <Avatar {...props} sx={{ backgroundColor: theme.palette.primary.main, ...sx }} />;
}

// the main layout for the entire site
// contains the sidebar, the title bar, and the basic layout restrictions for each page
export function Layout() {
  const api = useAPIContext();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // use media queries to adjust the layout based on the screen width
  const isMobile = useIsMobile();

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar sx={{ position: "sticky", zIndex: 3 }}>
        <Toolbar>
          {isMobile && (
            <>
              <IconButton
                size="large"
                color="inherit"
                edge="start"
                aria-label="menu"
                onClick={() => setSidebarOpen((prev) => !prev)}
                sx={{ marginRight: 1 }}
              >
                {sidebarOpen ? <CloseIcon /> : <MenuIcon />}
              </IconButton>
            </>
          )}

          <Logo isMobile={isMobile} />

          <Box sx={{ flexGrow: 1 }} />

          {api.session && <AvatarMenu />}
        </Toolbar>
      </AppBar>

      <Box className="sidebar-main-container" sx={{paddingLeft: isMobile ? 0 : "200px"}}>
        {isMobile && sidebarOpen && (
          <Box
            className="sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            sx={{ zIndex: 2 }}
          ></Box>
        )}

        <Sidebar
          open={sidebarOpen}
          isMobile={isMobile}
          onNavigate={() => setSidebarOpen(false)}
        />

        <Box className="main">
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

// an openable sidebar component containing navigation buttons for each page
export function Sidebar({
  open = false,
  isMobile = false,
  onNavigate = () => {},
}) {
  const api = useAPIContext();

  return (
    <Paper
      className="sidebar"
      sx={{
        left: open || !isMobile ? 0 : -200,
        zIndex: 2,
      }}
    >
      {[
        [HomeIcon, "Home", "/"],
        [InfoIcon, "About", "/about"],

        // if the user is logged in, show the "My Sweeps" button, or else show the "Login" button
        ...(api.session ? [
          [ManageSearchIcon, "My Sweeps", "/sweeps"]
        ] : [
          [LoginIcon, "Login", "/login"],
        ]),
      ].map((loc, i) => {
        const CurrentItemIcon = loc[0];

        return (
          <ListItemButton
            key={i}
            component={NavLink}
            to={loc[2]}
            onClick={onNavigate}
          >
            <ListItemIcon>
              <CurrentItemIcon color="primary" />
            </ListItemIcon>
            <ListItemText primary={loc[1]} />
          </ListItemButton>
        );
      })}
    </Paper>
  );
}
