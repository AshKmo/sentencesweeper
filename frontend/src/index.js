import React from 'react';
import ReactDOM from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { BrowserRouter } from 'react-router-dom';

import App from './App';
import './styles/index.css';

import { theme } from "./themes/Theme";

import SnackbarProvider from './components/SnackbarProvider';

import { APIProvider } from './components/APIProvider';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
  {/* Wrap the app in ThemeProvider and pass the theme for consistent styling */}
    <BrowserRouter>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {/* SnackbarProvider for showing Snackbars using a context */}
        <SnackbarProvider>
          {/* APIProvider for encapsulating authentication and API requests */}
          <APIProvider>
            <App />
          </APIProvider>
        </SnackbarProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);