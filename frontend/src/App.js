import { lazy } from "react";
import { Routes, Route } from "react-router-dom";

import { Layout } from "./components/Layout.jsx";

// load all pages from their respective JSX files
const HomePage = lazy(() => import(`./pages/HomePage/HomePage.jsx`));
const AboutPage = lazy(() => import(`./pages/AboutPage/AboutPage.jsx`));
const LoginPage = lazy(() => import(`./pages/LoginPage/LoginPage.jsx`));
const NotFoundPage = lazy(() => import(`./pages/NotFound/NotFound.jsx`));

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
