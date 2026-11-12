import { Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { useNavigate } from "react-router";
import { Typography, Box, Card, CardContent, Stack } from "@mui/material";
import { useState } from "react";
import Logo from "../../components/Logo";

import AccountForm from "../../components/AccountForm";
import { useAPIContext } from "../../hooks/apiContext";

export default function LoginPage() {
  const api = useAPIContext();

  // whether the form is a sign-up form or a login form
  const [signUp, setSignUp] = useState(false);

  const navigate = useNavigate();

  return (
    <>
      <Stack sx={{ alignItems: "center" }}>
        <Logo />

        <Card>
          <CardContent>
            <Stack>
              <AccountForm
                signupHandler={async (username, email, password) => {
                  // send the user details back to the server to create the user account
                  try {
                    await api.signUp(username, email, password);

                    setSignUp(false);
                  } catch (error) {
                    if (error.formErrors) return error.formErrors;
                    throw error;
                  }
                }}
                loginHandler={async (username, password) => {
                  // attempt to confirm the credentials with the server to obtain a token
                  try {
                    await api.login(username, password);

                    navigate("/");
                  } catch (error) {
                    if (error.formErrors) return error.formErrors;
                    throw error;
                  }
                }}
                signUp={signUp}
              />
              <Typography>
                {signUp ? "Already have an account" : "Don't have an account"}?{" "}
                <Link component="button" onClick={() => setSignUp(!signUp)}>
                  Sign {signUp ? "In" : "Up"}
                </Link>
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </>
  );
}
