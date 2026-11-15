/*
  RuleValidatorForm.jsx
  
  This file implements a basic structure for an MUI form that validates its input based on a series of validation rules for each input.
  The form can be reused to create as many forms as one likes with whatever inputs and validation restrictions one wants.
  The logic for this form is based on logic from the Week 8 React Showcase by Ricky Dong:
  https://swinburne.instructure.com/courses/77371/pages/week-8?module_item_id=5825494
*/

import { FormHelperText } from "@mui/material";
import { useId, useRef, useState, useContext, useEffect } from "react";
import { FormControl, InputLabel, Button, Alert, Box, Stack, Typography } from "@mui/material";
import { Check as CheckIcon, Close as CloseIcon, VerticalAlignBottom } from "@mui/icons-material"

import { RuleValidatorFormContext } from "../hooks/ruleValidatorFormContext";
import { APIError } from "../hooks/apiContext";
import { SnackbarContext } from "../hooks/snackbarContext";

const REACT_APP_DISABLE_VALIDATION = (process.env.REACT_APP_DISABLE_VALIDATION ?? "false") == "true"// || true

// a wrapper for a form field that provides the field with all the props it needs
// this receives the field errors from the form itself and shows them alongside the field, as well as descriptions of the validation rules themselves and accessibility wiring
export function RuleValidatorFormField({
  name,
  hint,
  required,
  label,
  inputConstructor,
  ...rest
}) {
  // retrieve the errors and indicators for this field from the form itself
  const fieldData = useContext(RuleValidatorFormContext).fieldData(name);

  const msgId = `${fieldData.id}-msg`;

  const inputId = `${fieldData.id}-input`;

  // set all the props the actual input component will need
  const inputProps = {
    id: inputId,
    name,
    label,
    required: required,
    value: fieldData.value,
    onChange: fieldData.onInputChange,
    onBlur: fieldData.onInputBlur,

    // accessibility wiring; this allows screen readers to describe the field using the field description or its error
    "aria-invalid": !!fieldData.error,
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
            // show each of the validation rules that the user must satisfy, with a little cross or tick to indicate whether they are satisfied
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
            <Alert severity="error" variant="outlined" sx={{contain: "inline-size"}}>
              {fieldData.serverError}
            </Alert>
        }
      </Stack>
    </FormControl>
  );
}

// a submit button that tells the form the data needs to be submitted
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

// a component that can be included somewhere in the form to retrieve and show the server's response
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

// reusable validator form component that checks its inputs against a series of validation rules
// accepts parameters for the function to execute when a valid submission is made, and descriptions for each field in the form:
/*
[
  "fieldName": {
    initialValue: "the initial value of the field",
    validationRules: [
      {
        label: "information the user sees about the validation rule",
        message: "information the user sees next to the field itself when the rule is broken",
        test: (value, values) => value.length < 100, // the rule itself, which is a function accepting the value for this particular field and the values of each other field
      },
      {
    ],
  },
]
*/
export function RuleValidatorForm({
  submitHandler,
  fields,
  children,
}) {
  const initialValues = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.initialValue]))
  const validationRules = Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, REACT_APP_DISABLE_VALIDATION ? [] : v.validationRules]))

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

  useEffect(() => {
    checkErrors({
      ...(serverResponseType === "error" ? {[Object.keys(fields)[0]]: null} : {}),
      ...serverErrors
    });
  }, [serverErrors, serverResponseType]);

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

  function checkErrors(errors) {
    const invalidFields = Object.keys(errors);
    if (invalidFields.length > 0) {
      // form.elements.namedItem() finds a control by name. Radio/checkbox groups
      // share a name, so we get a RadioNodeList → focus its first control.
      const element = formRef.current.elements.namedItem(invalidFields[0]);
      (element instanceof RadioNodeList ? element[0] : element)?.focus();
      // TODO: maybe show Snackbar alert when an error is found
      return true;
    }

    return false;
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setServerResponseType(null);
    setServerResponse(null);
    setServerErrors({});
    setTouched(
      Object.fromEntries(Object.keys(fields).map((key) => [key, true])),
    );

    if (checkErrors(errors)) {
      return;
    }

    // submit the results to the server and show any errors that are returned by it
    setSubmitting(true);
    try {
      const response = await submitHandler(values);

      if (response) {
        // if there is a general error, show it as an alert and also show it in the error location in the form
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

        // if there are field errors, show them beside each field
        if (response.fieldErrors) {
          setServerErrors(response.fieldErrors);
        }

        if (response.message) {
          setServerResponseType("success");
          setServerResponse(response);
        }
      }
    } catch (error) {
      // if there was an error in the submission process itself, catch it and print a friendly error message to the user
      setServerResponseType("error");
      setServerResponse(error instanceof APIError ? error.message : (() => {
        console.error(error);
        return "An unexpected error occurred";
      })());
    } finally {
      setSubmitting(false); // runs after success AND failure
    }
  }

  // make the appropriate data available to each field
  const formData = {
    submitting, // disable the fields when the form is being submitted
    fieldData,
    serverResponse: {
      type: serverResponseType, // whether the server response is an error
      response: serverResponse
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <RuleValidatorFormContext value={formData}>{children}</RuleValidatorFormContext>
    </form>
  );
}
