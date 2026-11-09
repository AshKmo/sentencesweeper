import { Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useLocation, useNavigate } from "react-router";
import {
  Typography,
  Box,
  Card,
  CardContent
} from "@mui/material";

import AccountForm from "../../components/AccountForm";
import { useAPIContext } from "../../hooks/apiContext";

export default function LoginPage() {
  const api = useAPIContext();

  const location = useLocation()
  
  const params = new URLSearchParams(location.search);

  const signUp = params.has("signup")

  const navigate = useNavigate();

  return (
    <>
      <AccountForm
      signupHandler={async (username, email, password) => {
        try {
          await api.signUp(username, email, password);
        } catch (error) {
          if (error.formErrors) return error.formErrors;
          throw error;
        }
      }}
      loginHandler={async (username, password) => {
        try {
          await api.login(username, password);

          navigate("/");
        } catch (error) {
          if (error.formErrors) return error.formErrors;
          throw error;
        }
      }}
      signUp={signUp} />
    </>
  );
}