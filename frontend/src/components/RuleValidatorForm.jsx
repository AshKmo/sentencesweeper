import { FormHelperText } from "@mui/material";
import { useId, useRef, useState, useContext } from "react";
import { FormControl, InputLabel, Button, Alert, Box, Stack, Typography } from "@mui/material";
import { Check as CheckIcon, Close as CloseIcon, VerticalAlignBottom } from "@mui/icons-material"

import { RuleValidatorFormContext } from "../hooks/ruleValidatorFormContext";
import { APIError } from "../hooks/apiContext";
import { SnackbarContext } from "../hooks/snackbarContext";

export function RuleValidatorFormField({
  name,
  hint,
  required,
  label,
  inputConstructor,
  ...rest
}) {
  const fieldData = useContext(RuleValidatorFormContext).fieldData(name);

  const msgId = `${fieldData.id}-msg`;

  const inputId = `${fieldData.id}-input`;

  const inputProps = {
    id: inputId,
    name,
    label,
    required: required,
    value: fieldData.value,
    onChange: fieldData.onInputChange,
    onBlur: fieldData.onInputBlur,
    "aria-invalid": Boolean(fieldData.error),
    "aria-describedby": msgId,
    disabled: fieldData.submitting
  };

  return (
    <FormControl error={fieldData.error} {...rest}>
      <InputLabel required={required} htmlFor={inputId}>
        {label}
      </InputLabel>

      {inputConstructor(inputProps)}

      <FormHelperText id={msgId} sx={{ contain: "inline-size" }}>
        {fieldData.error ?? hint}
      </FormHelperText>

      <Stack spacing={2}>
        <Stack sx={{ marginTop: 1, contain: "inline-size" }} spacing={0}>
          {
            fieldData.ruleData.map(rule => {
              const color = rule.satisfied ? "success" : undefined;

              const iconProps = {
                color,
                fontSize: "inherit",
                sx: {
                  fontSize: "19px"
                }
              };

              return (
                  <Stack direction="row" spacing={1} key={rule.label}>
                    {rule.satisfied ? <CheckIcon {...iconProps} /> : <CloseIcon {...iconProps} />}
                    <Typography color={color} variant="caption">{rule.label}</Typography>
                  </Stack>
              );
            })
          }
        </Stack>

        {
          fieldData.serverError &&
            <Alert severity="error" variant="outlined">
              {fieldData.serverError}
            </Alert>
        }
      </Stack>
    </FormControl>
  );
}

export function RuleValidatorFormSubmitButton({ children, ...props }) {
  const formData = useContext(RuleValidatorFormContext);

  return (
    <Button
      variant="contained"
      type="submit"
      loading={formData.submitting}
      {...props}
    >
      {children}
    </Button>
  );
}

export function RuleValidatorFormServerResponse({ ...props }) {
  const formData = useContext(RuleValidatorFormContext);

  return (
    <>
      {formData.serverResponse.type && (formData.serverResponse.type == "error" || formData.serverResponse.response) && (
        <Alert severity={formData.serverResponse.type} {...props} sx={{ contain: "inline-size" }}>
          {formData.serverResponse.response ?? "Failed: Unknown error"}
        </Alert>
      )}
    </>
  );
}

export function RuleValidatorForm({
  submitHandler,
  fields,
  children,
}) {
  const initialValues = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.initialValue]))
  const validationRules = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.validationRules]))

  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverResponseType, setServerResponseType] = useState(null);
  const [serverResponse, setServerResponse] = useState(null);
  const [serverErrors, setServerErrors] = useState({})
  const formRef = useRef(null);
  const fileRef = useRef(null);
  const uid = useId();

  const { showSnackbar } = useContext(SnackbarContext);

  function validate(values) {
    const errors = {};

    for (const fieldName in validationRules) {
      for (const rule of validationRules[fieldName]) {
        if (!rule.test(values[fieldName], values)) {
          errors[fieldName] = rule.message;
        }
      }
    }

    return errors;
  }

  const errors = validate({ ...initialValues, ...values }); // derived every render – always up to date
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

  function fieldData(name) {
    return {
      id: `${uid}-${name}`,
      value: values[name],
      error: errorFor(name),
      serverError: serverErrors[name],
      ruleData: (validationRules[name] || []).map(rule => ({
        label: rule.label,
        satisfied: rule.test(values[name], values)
      })),
      submitting,
      onInputChange: handleChange,
      onInputBlur: handleBlur,
    };
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setServerResponseType(null);
    setServerResponse(null);
    setTouched(
      Object.fromEntries(Object.keys(fields).map((key) => [key, true])),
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
      const response = await submitHandler(values);

      if (response) {
        if (response.generalError) {
          setServerResponseType("error");
          setServerResponse(response.generalError);

          showSnackbar({
            content:
            <Alert
            severity="error"
            >{response.generalError}</Alert>
          });
        }

        if (response.fieldErrors) {
          setServerErrors(response.fieldErrors);
        }

        if (response.message) {
          setServerResponseType("success");
          setServerResponse(response);
        }
      }
    } catch (error) {
      setServerResponseType("error");
      setServerResponse(error instanceof APIError ? error.message : (() => {
        console.error(error);
        return "An unexpected error occurred";
      })());
    } finally {
      setSubmitting(false); // runs after success AND failure
    }
  }

  function handleReset() {
    setValues(initialValues);
    setTouched({});
    setServerResponseType(null);
    setServerResponse(null);
    // File inputs cannot be controlled (their value is read-only), so clear the DOM node directly.
    if (fileRef.current) fileRef.current.value = "";
  }

  const formData = {
    submitting,
    fieldData,
    serverResponse: {
      type: serverResponseType,
      response: serverResponse
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <RuleValidatorFormContext value={formData}>{children}</RuleValidatorFormContext>
    </form>
  );
}
