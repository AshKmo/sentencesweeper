import {
  Card,
  CardContent,
  Typography,
  Box,
  OutlinedInput,
  Link,
} from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import Logo from "../components/Logo";
import {
  ValidatorForm,
  ValidatorFormField,
  ValidatorFormServerResponse,
  ValidatorFormSubmitButton,
} from "../components/ValidatorForm";
import PasswordInput from "../components/PasswordInput";

export const INITIAL_VALUES = {
  username: "",
  email: "",
  password: "",
  confirmPassword: "",
};

// export function getPasswordStrength(password) {
//   let score = 0;
//   if (password.length >= 8) score += 1;
//   if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
//   if (/\d/.test(password)) score += 1;
//   if (/[^A-Za-z0-9]/.test(password)) score += 1;
//   return { score, label: ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score] };
// }

/** Pretend back-end: waits 1.5 s, and rejects one "already used" email. */
function fakeRegister(values) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (values.email.toLowerCase() === "taken@example.com") {
        reject(new Error("This email is already registered to another team."));
      } else {
        resolve();
      }
    }, 1500);
  });
}

// Small layout helper: label + control + hint/error message.
// function Field({ uid, name, label, required, hint, error, fieldConstructor }) {
//   const id = `${uid}-${name}`;

//   return (
//     <FormControl error={error}>
//       <InputLabel required={required} htmlFor={id}>
//         {label}
//       </InputLabel>

//       {fieldConstructor(name, label)}

//       <FormHelperText
//         id={`${id}-msg`}
//         className={error ? "error-text" : "hint"}
//         sx={{ contain: "inline-size" }}
//       >
//         {error ?? hint}
//       </FormHelperText>
//     </FormControl>
//   );
// }

export default function AccountForm({ signUp }) {
  const initialValues = {
    ...(signUp && { username: "" }),
    email: "",
    password: "",
    ...(signUp && { confirmPassword: "" }),
  };

  /** Returns { fieldName: 'message' } for every invalid field, in form order. */
  function validate(values) {
    const errors = {};

    if (signUp) {
      const username = values.username.trim();
      if (!username) errors.username = "Please enter a username.";
    }

    if (!values.email) errors.email = "Please enter your email address.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
      errors.email = "Please enter a valid email, e.g. bob@example.com";

    if (!values.password) errors.password = "Please enter a password.";
    // else if (getPasswordStrength(values.password).score < 3) {
    //   errors.password = 'Too weak – use 8+ characters with upper & lower case letters and a number.';
    // }

    if (signUp) {
      if (!values.confirmPassword)
        errors.confirmPassword = "Please confirm your password.";
      else if (values.password !== values.confirmPassword)
        errors.confirmPassword = "Passwords must match.";
    }

    return errors;
  }

  return (
    <Box
      sx={{ display: "flex", alignItems: "center", flexDirection: "column" }}
    >
      <Logo />

      {/* noValidate turns off the browser's own error bubbles – we show our own messages */}
      <Card sx={{ marginTop: 1, display: "inline-block" }}>
        <CardContent>
          <ValidatorForm
            initialValues={initialValues}
            onSubmit={fakeRegister}
            onValidate={validate}
          >
            <Box sx={{ display: "flex", gap: 2, flexDirection: "column" }}>
              {/*
                <Field id={idFor('email')} label="Student email" required hint="We send the confirmation here." error={errorFor('email')}>
                  <input type="email" autoComplete="email" required {...inputProps('email')} placeholder="alex@student.example.edu.au" />
                </Field>
                */}

              {signUp && (
                <ValidatorFormField
                  name="username"
                  label="Username"
                  hint="Your username"
                  required
                  inputConstructor={(inputProps) => (
                    <OutlinedInput {...inputProps} />
                  )}
                />
              )}

              <ValidatorFormField
                name="email"
                label="Email address"
                hint="Your email address"
                required
                inputConstructor={(inputProps) => (
                  <OutlinedInput {...inputProps} />
                )}
              />

              <ValidatorFormField
                name="password"
                label="Password"
                hint="Your password"
                required
                inputConstructor={(inputProps) => (
                  <PasswordInput {...inputProps} />
                )}
              />

              {signUp && (
                <ValidatorFormField
                  name="confirmPassword"
                  label="Confirm password"
                  hint="Your password again"
                  required
                  inputConstructor={(inputProps) => (
                    <PasswordInput {...inputProps} />
                  )}
                />
              )}

              <ValidatorFormSubmitButton>
                {signUp ? "Sign Up" : "Sign In"}
              </ValidatorFormSubmitButton>

              <ValidatorFormServerResponse />

              {
                <Typography>
                  {signUp ? "Already have an account" : "Don't have an account"}
                  ?{" "}
                  <Link
                    component={RouterLink}
                    to={"/login" + (signUp ? "" : "?signup")}
                  >
                    {signUp ? "Sign In" : "Sign Up"}
                  </Link>
                </Typography>
              }
            </Box>
          </ValidatorForm>
        </CardContent>
      </Card>
    </Box>
  );
}
