import { Link } from "@mui/material";
import { useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  OutlinedInput,
  Box,
  Button,
  Stack,
} from "@mui/material";
import {
  ValidatorForm,
  ValidatorFormField,
  ValidatorFormServerResponse,
  ValidatorFormSubmitButton,
} from "../../components/ValidatorForm";

import ThresholdExplorer from "../../components/ThresholdExplorer/ThresholdExplorer";

export default function HomePage() {
  const [threshold, setThreshold] = useState(0.5);

  function validate(values) {
    const errors = {}

    if (values.text.length < 100 || values.text.length > 25_000)
      errors.text = "Length must be between 100 and 25,000 characters"

    return errors;
  }

  return (
    <Stack>
      <Typography variant="h4">Get Started</Typography>

        <Card>
            <CardContent>
              <ValidatorForm
                initialValues={{
                  text: ""
                }}
                onSubmit={values => {}}
                onValidate={validate}
              >
                <Stack>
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
                </Stack>
              </ValidatorForm>
            </CardContent>
        </Card>

        <Card>
          <CardContent>
            <ThresholdExplorer threshold={threshold} setThreshold={setThreshold} />
          </CardContent>
        </Card>
    </Stack>
  );
}
