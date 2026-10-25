import { Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  OutlinedInput,
  Box,
  Button,
} from "@mui/material";
import {
  ValidatorForm,
  ValidatorFormField,
  ValidatorFormServerResponse,
  ValidatorFormSubmitButton,
} from "../../components/ValidatorForm";

export default function HomePage() {
  function validate(values) {
    const errors = {}

    if (values.text.length < 100 || values.text.length > 25_000)
      errors.text = "Length must be between 100 and 25,000 characters"

    return errors;
  }

  return (
    <>
      <Typography variant="h4">Get Started</Typography>

      <Card sx={{ marginTop: 1 }}>
          <CardContent>
            <ValidatorForm
              initialValues={{
                text: ""
              }}
              onSubmit={values => {alert(JSON.stringify(values))}}
              onValidate={validate}
            >
              <Box
              sx={{display:"flex",flexDirection:"column",gap:2}}
              >
                <ValidatorFormField
                  name="text"
                  label="Sweep your chosen text here..."
                  required
                  sx={{ width: "100%" }}
                  inputConstructor={(inputProps) => (
                    <OutlinedInput {...inputProps} multiline rows={10} />
                  )}
                />

                <Box sx={{ display: "flex", justifyContent: "right" }}>
                  <ValidatorFormSubmitButton>Sweep</ValidatorFormSubmitButton>
                </Box>

                <ValidatorFormServerResponse />
              </Box>
            </ValidatorForm>
          </CardContent>
      </Card>
    </>
  );
}
