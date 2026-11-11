import { Link } from "@mui/material";
import { useState, useRef } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  OutlinedInput,
  Box,
  Button,
  Stack,
  Grid,
  Container,
  Slider,
} from "@mui/material";
import {
  RuleValidatorForm,
  RuleValidatorFormField,
  RuleValidatorFormServerResponse,
  RuleValidatorFormSubmitButton,
} from "../../components/RuleValidatorForm";

import ThresholdExplorer from "../../components/ThresholdExplorer/ThresholdExplorer";
import { useAPIContext } from "../../hooks/apiContext";
import { useIsMobile } from "../../hooks/hooks";
import LabeledSlider from "../../components/LabeledSlider";
import ShapWaterfall from "../../components/ShapWaterfall/ShapWaterfall";

export default function HomePage() {
  const isMobile = useIsMobile();

  const api = useAPIContext();

  const [threshold, setThreshold] = useState(0.5);

  const [texts, setTexts] = useState([
      {
        id: 0,
        text: "(Example text). This is an example piece of text to show what the output might look like",
        base_rate: 0.18,
        features: {
          domain_age_days: [3, 0.29],
          suspicious_words: [2, 0.21],
          has_https: [0, 0.12],
          url_length: [54, 0.05],
          num_subdomains: [1, 0.04],
          num_hyphens: [1, 0.04],
          special_chars: [2, 0.03],
          has_ip_address: [0, -0.02],
          num_dots: [3, 0.01],
          path_depth: [2, 0.01],
        },
      },
      {
        id: 1,
        text: "(Example text). This is another example piece of text to show what the output might look like",
        base_rate: 0.05,
        features: {
          asdf: [3, 0.29],
          suspicious_words: [2, 0.21],
          has_https: [0, 0.12],
          url_length: [54, 0.05],
          num_subdomains: [1, 0.04],
        },
      },
    ]
  );

  function addText(text, prediction) {
    // TODO: remove this when the endpoint gets updated
    return;
    
    setTexts(texts => texts + [
      {
        id: texts.length,
        text: text,
        base_rate: prediction.explainer_base,
        features: prediction.explainer_values
      }
    ]);
  }

  const [serverResults, setServerResults] = useState(null);

  const probability = serverResults ? +Math.floor(serverResults?.prob_ai * 100).toFixed(0) : null;
  const prediction = serverResults ? serverResults.prob_ai >= threshold : null;

  const resultColor = prediction === null ? "" : prediction ? "error" : "success";

  function validate(values) {
    const errors = {};

    if (values.text.length < 100 || values.text.length > 25_000)
      errors.text = "Length must be between 100 and 25,000 characters";

    return errors;
  }

  return (
    <Stack>
      <Typography variant="h4">Get Started</Typography>

      <Card>
        <CardContent>
          <Box spacing={2} sx={{display:"flex", flexWrap: "wrap", gap: 2}}>
            <Box sx={{ minWidth: isMobile ? "100%" : "400px", flexGrow: 9**9 }}>
              <RuleValidatorForm
                fields={{
                  text: {
                    initialValue: "",
                    validationRules: [
                      {
                        label: "Between 100 and 10,000 characters long",
                        message: "Must be 100 to 10,000 characters long",
                        test: (v) => 100 <= v.length && v.length <= 100_000,
                      },
                    ],
                  },
                }}
                submitHandler={async values => {
                  setServerResults(null);

                  try {
                    const serverResults = await api.predict(values.text)
                    setServerResults(serverResults);
                    addText(values.text, serverResults);
                  } catch (error) {
                    if (error.formErrors) return error.formErrors;
                    throw error;
                  }
                }}
              >
                <Stack>
                  <RuleValidatorFormField
                    name="text"
                    label="Sweep your chosen text here..."
                    required
                    sx={{ width: "100%" }}
                    onChange={() => setServerResults(null)}
                    inputConstructor={(inputProps) => (
                      <OutlinedInput {...inputProps} multiline rows={10} />
                    )}
                    hint=" "
                  />

                  <Box sx={{ display: "flex", justifyContent: "right" }}>
                    <RuleValidatorFormSubmitButton>
                      Sweep
                    </RuleValidatorFormSubmitButton>
                  </Box>

                  <RuleValidatorFormServerResponse />
                </Stack>
              </RuleValidatorForm>
            </Box>

            <Box
              sx={{
                minWidth: "200px",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                flexGrow: 1
              }}
            >
              <Stack sx={{ textAlign: "center" }}>
                <Stack spacing={0}>
                <Typography sx={{contain: "inline-size"}}>Confidence in AI-generation:</Typography>
                <Typography color={resultColor} variant="h2">{`${serverResults ? probability : "--"}%`}</Typography>
                <Typography>Prediction:</Typography>
                <Typography color={resultColor}><strong>{`${prediction === null ? "--" : prediction ? "AI-generated" : "Human-authored"}`}</strong></Typography>
                </Stack>

                <LabeledSlider label="Threshold" value={threshold} onChange={e => setThreshold(+e.target.value)} valueToText={v => (v * 100).toFixed(0) + "%"} step={0.01} min={0} max={1} sx={{minWidth: "150px", textAlign: "left"}} />
              </Stack>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h5">Which threshold should I use?</Typography>

            <Typography>Below is an evaluation of the model on 2,000 unseen texts. Drag the slider or the graph handle below to change the threshold and to observe the resultant changes to the prediction's metrics. By default the histogram shows the percentages of these texts within their individual classes, but you can also choose to show the raw counts if you wish.</Typography>

            <ThresholdExplorer
              threshold={threshold}
              setThreshold={setThreshold}
            />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h5">Why did the model return these results?</Typography>

            <Typography>Below is a SHAP analysis of how each feature contributed to the decision.</Typography>
          
            <ShapWaterfall texts={texts} />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
