import { lazy, createContext, useContext, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import { Box } from "@mui/material";

import ErrorBoundary from "./components/ErrorBoundary";
import { Layout } from "./components/Layout";

// load all pages from their respective JSX files
const ErrorFallbackPage = lazy(() => import(`./pages/ErrorFallbackPage/ErrorFallbackPage.jsx`));
const HomePage = lazy(() => import(`./pages/HomePage/HomePage.jsx`));
const AboutPage = lazy(() => import(`./pages/AboutPage/AboutPage.jsx`));
const LoginPage = lazy(() => import(`./pages/LoginPage/LoginPage.jsx`));
const SweepsPage = lazy(() => import(`./pages/Sweeps/SweepsPage.jsx`));
const NotFoundPage = lazy(() => import(`./pages/NotFound/NotFound.jsx`));

const PageTitleContext = createContext("SentenceSweeper");

function Page({ title, children }) {
  const parentTitle = useContext(PageTitleContext);

  const combinedTitle = `${title} | ${parentTitle}`;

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
