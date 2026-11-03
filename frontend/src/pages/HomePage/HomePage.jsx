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
  RuleValidatorForm,
  RuleValidatorFormField,
  RuleValidatorFormServerResponse,
  RuleValidatorFormSubmitButton,
} from "../../components/RuleValidatorForm";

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
              <RuleValidatorForm
                fields={{
                  text: {
                    initialValue: "",
                    validationRules: [
                      { label: "Between 100 and 10,000 characters long", message: "Must be 100 to 10,000 characters long", test: v => 100 <= v.length && v.length <= 100_000 }
                    ]
                  }
                }}
                submitHandler={values => {}}
              >
                <Stack>
                  <RuleValidatorFormField
                    name="text"
                    label="Sweep your chosen text here..."
                    required
                    sx={{ width: "100%" }}
                    inputConstructor={(inputProps) => (
                      <OutlinedInput {...inputProps} multiline rows={10} />
                    )}
                  />

                  <Box sx={{ display: "flex", justifyContent: "right" }}>
                    <RuleValidatorFormSubmitButton>Sweep</RuleValidatorFormSubmitButton>
                  </Box>

                  <RuleValidatorFormServerResponse />
                </Stack>
              </RuleValidatorForm>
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
