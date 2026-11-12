/*
  App.js, the main entry point for the app
  Lazily loads the pages the user requests, and automatically handles page titles and path routing
*/

import { lazy, createContext, useContext, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import { Box } from "@mui/material";

import ErrorBoundary from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";

// load all pages lazily from their respective JSX files
const ErrorFallbackPage = lazy(() => import(`./pages/ErrorFallbackPage/ErrorFallbackPage.jsx`));
const HomePage = lazy(() => import(`./pages/HomePage/HomePage.jsx`));
const AboutPage = lazy(() => import(`./pages/AboutPage/AboutPage.jsx`));
const LoginPage = lazy(() => import(`./pages/LoginPage/LoginPage.jsx`));
const SweepsPage = lazy(() => import(`./pages/SweepsPage/SweepsPage.jsx`));
const NotFoundPage = lazy(() => import(`./pages/NotFoundPage/NotFound.jsx`));

const PageTitleContext = createContext("SentenceSweeper");

// a wrapper for each page, which automatically handles the document title and 
function Page({ title, children }) {
  const parentTitle = useContext(PageTitleContext);

  const combinedTitle = `${title} | ${parentTitle}`;

  // set the document title based on the combined title developed above
  useEffect(() => {
    document.title = combinedTitle;
  });

  return (
    <ErrorBoundary fallback={<ErrorFallbackPage />}>
      <PageTitleContext value={combinedTitle}>
        <Box sx={{display: "flex", justifyContent: "center"}}>
          <Box sx={{maxWidth: "1000px", minWidth: 0, flexGrow: 1}}>
            {children}
          </Box>
        </Box>
      </PageTitleContext>
    </ErrorBoundary>
  );
}

// establish the routing layout for the site
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Page title="Home"><HomePage /></Page>} />
        <Route path="/about" element={<Page title="About"><AboutPage /></Page>} />
        <Route path="/login" element={<Page title="Login"><LoginPage /></Page>} />
        <Route path="/sweeps" element={<Page title="My Sweeps"><SweepsPage /></Page>} />

        <Route path="*" element={<Page title="Not Found"><NotFoundPage /></Page>} />
      </Route>
    </Routes>
  );
}

export default App;
