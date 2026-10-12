import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
   
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <Box>
            <MainAppBar />
          </Box>
        }/>
        <Route path="/about" element={
          <Box>
            <MainAppBar />
          </Box>
        }/>
      </Routes>
    </Router>
  );
}

function MainAppBar() {
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6">
          SentenceSweeper
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default App;
