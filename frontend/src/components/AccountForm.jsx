import {
  Card,
  CardContent,
  Typography,
  Box,
  OutlinedInput,
  Link,
  Stack,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import Logo from "../components/Logo";
import {
  RuleValidatorForm,
  RuleValidatorFormField,
  RuleValidatorFormServerResponse,
  RuleValidatorFormSubmitButton,
} from "../components/RuleValidatorForm";
import PasswordInput from "../components/PasswordInput";
import { Login } from "@mui/icons-material";
import { useState, useContext } from "react";
import { APIContext, APIError } from "../hooks/apiContext";

const FIELDS = {
  username: {
    initialValue: "",
    validationRules: [
      {
        label: "Between 3 and 32 characters long",
        message: "Must be 3 to 32 characters long",
        test: (v) => 3 <= v.length && v.length <= 32,
      },
      {
        label: "Contains only letters, numbers and underscores",
        message: "Must contain only letters, numbers and underscores",
        test: (v) => /^\w+$/.test(v),
      },
    ],
  },

  email: {
    initialValue: "",
    validationRules: [
      {
        label: "Valid email address",
        message: "Must be a valid email address",
        test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      },
      {
        label: "Between 1 and 254 characters long",
        message: "Must be 1 to 254 characters long",
        test: (v) => 1 <= v.length && v.length <= 254,
      },
    ],
  },

  password: {
    initialValue: "",
    validationRules: [
      {
        label: "Between 6 and 50 characters long",
        message: "Must be 6 to 50 characters long",
        test: (v) => 6 <= v.length && v.length <= 50,
      },
    ],
  },

  confirmPassword: {
    initialValue: "",
    validationRules: [
      {
        label: "Matches password",
        message: "Must match password",
        test: (v, values) => v == values.password,
      },
    ],
  },
};

export default function AccountForm() {
  const [signUp, setSignUp] = useState(false);

  return (
    <Stack sx={{ alignItems: "center" }}>
      <Logo />

      <Card>
        <CardContent>
          <Stack>
            {signUp ? (
              <SignUpForm onSwitch={() => setSignUp(false)} />
            ) : (
              <LoginForm />
            )}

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
  );
}

function SignUpForm() {
  const api = useContext(APIContext);

  async function submitHandler(values) {
    try {
      await api.signUp(values.username, values.email, values.password);
    } catch (error) {
      if (error.formErrors) return error.formErrors;
      throw error;
    }
  }

  return (
    <RuleValidatorForm fields={FIELDS} submitHandler={submitHandler}>
      <Stack spacing={3}>
        <RuleValidatorFormField
          name="username"
          label="Username"
          hint="An arbitrary username"
          required
          inputConstructor={(inputProps) => <OutlinedInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="email"
          label="Email address"
          hint="Your email address"
          required
          inputConstructor={(inputProps) => <OutlinedInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="password"
          label="Password"
          hint="An arbitrary password"
          required
          inputConstructor={(inputProps) => <PasswordInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="confirmPassword"
          label="Confirm password"
          hint="Enter your password again"
          required
          inputConstructor={(inputProps) => <PasswordInput {...inputProps} />}
        />

        <RuleValidatorFormSubmitButton>Sign Up</RuleValidatorFormSubmitButton>

        <RuleValidatorFormServerResponse />
      </Stack>
    </RuleValidatorForm>
  );
}

function LoginForm() {
  const api = useContext(APIContext);

  async function submitHandler(values) {
    try {
      await api.login(values.username, values.password);
    } catch (error) {
      if (error.formErrors) return error.formErrors;
      throw error;
    }
  }

  return (
    <RuleValidatorForm
      fields={(({ username, password }) => ({ username, password }))(FIELDS)}
      submitHandler={submitHandler}
    >
      <Stack spacing={3}>
        <RuleValidatorFormField
          name="username"
          label="Username"
          hint="Your username"
          required
          inputConstructor={(inputProps) => <OutlinedInput {...inputProps} />}
        />

        <RuleValidatorFormField
          name="password"
          label="Password"
          hint="Your password"
          required
          inputConstructor={(inputProps) => <PasswordInput {...inputProps} />}
        />

        <RuleValidatorFormSubmitButton>Sign In</RuleValidatorFormSubmitButton>

        <RuleValidatorFormServerResponse />
      </Stack>
    </RuleValidatorForm>
  );
}
