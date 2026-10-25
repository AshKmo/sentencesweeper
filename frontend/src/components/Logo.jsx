import { useState } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Card,
  CardContent,
  TextField,
  Typography,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Box,
  Paper,
  List,
  ListItem,
  InputAdornment,
  FormControl,
  InputLabel,
  OutlinedInput,
  Button,
  Link,
  SvgIcon
} from "@mui/material";
import {
  Password,
  Person as PersonIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";
import { Link as RouterLink } from "react-router-dom";

export default function Logo({isMobile}) {
  return (
    <Box sx={{display:"flex", gap: 2}}>
      <img alt="SentenceSweeper logo" src="logo.svg" style={{height:"40px"}} />

      {!isMobile && <Typography variant="h5">SentenceSweeper</Typography>}
    </Box>
  );
}
