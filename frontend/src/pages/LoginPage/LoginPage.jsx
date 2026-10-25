import { Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useLocation } from "react-router";
import {
  Typography,
  Box,
  Card,
  CardContent
} from "@mui/material";

import AccountForm from "../../components/AccountForm";

export default function LoginPage() {
  const location = useLocation()
  
  const params = new URLSearchParams(location.search);

  const signUp = params.has("signup")

  return (
    <>
      <AccountForm signUp={signUp} />
    </>
  );
}