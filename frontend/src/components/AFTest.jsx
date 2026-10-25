import { FormHelperText } from "@mui/material";
import { useId, useRef, useState } from "react";

export const INITIAL_VALUES = {
  username: "",
  email: "",
  password: "",
};

// export function getPasswordStrength(password) {
//   let score = 0;
//   if (password.length >= 8) score += 1;
//   if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
//   if (/\d/.test(password)) score += 1;
//   if (/[^A-Za-z0-9]/.test(password)) score += 1;
//   return { score, label: ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'][score] };
// }

/** Returns { fieldName: 'message' } for every invalid field, in form order. */
export function validate(values) {
  const errors = {};

  const username = values.username.trim();
  if (!username) errors.username = "Please enter a username.";

  if (!values.email) errors.email = "Please enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))
    errors.email = "Please enter a valid email, e.g. bob@example.com";

  if (!values.password) errors.password = "Please enter a password.";
  // else if (getPasswordStrength(values.password).score < 3) {
  //   errors.password = 'Too weak – use 8+ characters with upper & lower case letters and a number.';
  // }

  if (values.password !== values.confirmPassword)
    errors.confirmPassword = "Passwords must match.";

  return errors;
}

/** Pretend back-end: waits 1.5 s, and rejects one "already used" email. */
export function fakeRegister(values) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (values.email.toLowerCase() === "taken@example.com") {
        reject(new Error("This email is already registered to another team."));
      } else {
        resolve({ id: Math.floor(Math.random() * 9000) + 1000 });
      }
    }, 1500);
  });
}

// Small layout helper: label + control + hint/error message.
function Field({ id, label, required, hint, error, children }) {
  return (
    <FormControl error={error}>
      <InputLabel /*htmlFor={id}*/>
        {label}
        {required && (
          <span className="required-field-indicator" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </InputLabel>

      {children}

      <FormHelperText
        id={`${id}-msg`}
        className={error ? "error-text" : "hint"}
      >
        {error ?? hint}
      </FormHelperText>
    </FormControl>
  );
}

function PasswordInput({ ...rest }) {
  const [shown, setShown] = useState(false);

  return (
    <OutlinedInput
      {...rest}
      type={shown ? "text" : "password"}
      endAdornment={
        <InputAdornment position="end">
          <IconButton
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown((shown) => !shown)}
            onMouseDown={(e) => e.preventDefault()}
            onMouseUp={(e) => e.preventDefault()}
            edge="end"
          >
            {shown ? <VisibilityIcon /> : <VisibilityOffIcon />}
          </IconButton>
        </InputAdornment>
      }
    />
  );
}

export default function PasswordForm() {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const formRef = useRef(null);
  const uid = useId();

  const errors = validate(values); // derived every render – always up to date
  //const strength = getPasswordStrength(values.password);
  const idFor = (name) => `${uid}-${name}`;
  const errorFor = (name) => (touched[name] ? errors[name] : undefined);

  // ONE handler for every input type.
  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => {
      return { ...prev, [name]: value };
    });
  }

  function handleBlur(event) {
    setTouched((prev) => ({ ...prev, [event.target.name]: true }));
  }

  // The props every simple input shares: value, handlers and a11y wiring.
  function inputProps(name) {
    return {
      id: idFor(name),
      name,
      value: values[name],
      onChange: handleChange,
      onBlur: handleBlur,
      "aria-invalid": Boolean(errorFor(name)),
      "aria-describedby": `${idFor(name)}-msg`,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page

    setServerError(null);

    setTouched(
      Object.fromEntries(Object.keys(INITIAL_VALUES).map((key) => [key, true])),
    );

    const invalidFields = Object.keys(errors);

    if (invalidFields.length > 0) {
      const element = formRef.current.elements.namedItem(invalidFields[0]);
      element?.focus();
      return;
    }

    setSubmitting(true);

    try {
      await fakeRegister(values);

      alert("Response received");
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Box
      sx={{ display: "flex", alignItems: "center", flexDirection: "column" }}
    >
      <Logo />

      {/* noValidate turns off the browser's own error bubbles – we show our own messages */}
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        aria-describedby={`${uid}-intro`}
      >
        <Typography id={`${uid}-intro`}>
          Fields marked <span className="required">*</span> are required. Tip:
          use <code>taken@example.com</code> to see a server error.
        </Typography>

        <Card sx={{ marginTop: 1, display: "inline-block" }}>
          <CardContent>
            <Box sx={{ display: "flex", gap: 2, flexDirection: "column" }}>
              <fieldset className={styles.plain} disabled={submitting}>
                {/*
                <Field id={idFor('email')} label="Student email" required hint="We send the confirmation here." error={errorFor('email')}>
                  <input type="email" autoComplete="email" required {...inputProps('email')} placeholder="alex@student.example.edu.au" />
                </Field>
                */}

                {signUp && <TextField variant="outlined" label="Username" />}

                <Field id={idFor("email")} label="Email address" required error={errorFor("email")}>
                  <OutlinedInput />
                </Field>

                <Field id={idFor("password")} label="Password" required error={errorFor("password")}>
                  <PasswordField />
                </Field>

                {signUp && (
                  <Field id={idFor("confirmPassword")} label="Confirm password" required error={errorFor("confirmPassword")}>
                    <PasswordField />
                  </Field>
                )}

                <Button variant="contained" type="submit" loading={submitting}>
                  {signUp ? "Sign Up" : "Sign In"}
                </Button>

                {
                  <Typography>
                    {signUp
                      ? "Already have an account"
                      : "Don't have an account"}
                    ?{" "}
                    <Link
                      component={RouterLink}
                      to={"/login" + (signUp ? "" : "?signup")}
                    >
                      {signUp ? "Sign In" : "Sign Up"}
                    </Link>
                  </Typography>
                }
              </fieldset>
            </Box>

            {serverError && <Typography role="alert">{serverError}</Typography>}
          </CardContent>
        </Card>
      </form>
    </Box>
  );
}
