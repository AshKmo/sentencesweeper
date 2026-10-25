import { FormHelperText } from "@mui/material";
import { useId, useRef, useState, useContext } from "react";
import {
  AppBar,
  Toolbar,
  IconButton,
  Card,
  CardContent,
  TextField,
  Typography,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Box,
  Paper,
  List,
  ListItem,
  InputAdornment,
  FormControl,
  InputLabel,
  OutlinedInput,
  Button,
  Link,
} from "@mui/material";
import {
  Password,
  Person as PersonIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";

import ValidatorFormContext from "../hooks/ValidatorFormContext";

function Field({ name, hint, required }) {
  const fieldData = useContext(ValidatorFormContext)(name);

  const msgId = `${fieldData.id}-msg`;

  const inputId = `${fieldData.id}-input`;

  const inputProps = {
    id: inputId,
    name,
    required: required,
    value: fieldData.value,
    onChange: fieldData.onInputChange,
    onBlur: fieldData.onInputBlur,
    "aria-invalid": Boolean(fieldData.error),
    "aria-describedby": msgId,
  };

  return (
    <FormControl error={fieldData.error}>
      <InputLabel required={required} htmlFor={inputId}>
        {label}
      </InputLabel>

      {inputConstructor(inputProps)}

      <FormHelperText
        id={msgId}
        sx={{ contain: "inline-size" }}
      >
        {fieldData.error ?? hint}
      </FormHelperText>
    </FormControl>
  );
}

function ValidatorForm({
  initialValues,
  onSubmit,
  onValidate,
  children
}) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [result, setResult] = useState(null);
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const uid = useId();

  //const { showToast } = useToast();

  const errors = onValidate(values); // derived every render – always up to date
  const errorFor = (name) => (touched[name] ? errors[name] : undefined);

  // ONE handler for every input type.
  function handleChange(event) {
    const { name, type, value, checked, files } = event.target;
    setValues((prev) => {
      if (type === "checkbox" && Array.isArray(prev[name])) {
        // Checkbox GROUP → add or remove this value from the array
        const list = checked
          ? [...prev[name], value]
          : prev[name].filter((v) => v !== value);
        return { ...prev, [name]: list };
      }
      if (type === "checkbox") return { ...prev, [name]: checked };
      if (type === "file") return { ...prev, [name]: files[0] ?? null };
      return { ...prev, [name]: value }; // text, email, select, radio, range, color…
    });
  }

  function handleBlur(event) {
    setTouched((prev) => ({ ...prev, [event.target.name]: true }));
  }

  function fieldProps(name) {
    return {
      id: `${uid}-${name}`,
      value: values[name],
      error: errorFor(name),
      onInputChange: handleChange,
      onInputBlur: handleBlur,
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
      // form.elements.namedItem() finds a control by name. Radio/checkbox groups
      // share a name, so we get a RadioNodeList → focus its first control.
      const element = formRef.current.elements.namedItem(invalidFields[0]);
      (element instanceof RadioNodeList ? element[0] : element)?.focus();
      //showToast({ type: 'error', title: 'Please check the form', message: `${invalidFields.length} field(s) need attention.` });
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSubmit(values);

      //showToast({ type: 'success', title: 'Team registered', message: `Welcome aboard, ${values.fullName}!` });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false); // runs after success AND failure
    }
  }

  function handleReset() {
    setValues(INITIAL_VALUES);
    setTouched({});
    setResult(null);
    setServerError(null);
    // File inputs cannot be controlled (their value is read-only), so clear the DOM node directly.
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <fieldset
        disabled={submitting}
        style={{ border: 0, padding: 0, margin: 0 }}
      >
        <ValidatorFormContext value={fieldProps}>
          {children}
        </ValidatorFormContext>
      </fieldset>
    </form>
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