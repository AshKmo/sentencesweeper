import { Divider, Link } from "@mui/material";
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
      text: "(Example text) This is a piece of example text. Submit a Sweep to see the waterfall graph generated for your own texts.",
      base_rate: 0.37652784993239996,
      features: {
        POS_PRP: [0, 0.07314263496641966],
        POS_RB: [0, 0.2074988432573321],
        POS_VBP: [0, 0.15108982486973557],
        POS_CC: [0, -0.016744661336371206],
        POS_JJ: [0.09090909090909091, 0.01883145288756294],
        POS_NNS: [0, 0.11864196144440879],
        spelling_rate: [0, 0.07752491667921944],
        dot_point_count: [0, -0.00020416026564090364],
        various_mean_word_length: [4.2727272727272725, -0.03419788038548741],
        various_whitespace_rate: [0.17647058823529413, 0.02619695716510168],
        various_word_density: [0.18487394957983194, 0.001063480856871558],
      },
    },
  ]);

  function addText(text, prediction) {
    setTexts((texts) =>
      texts.concat([
        {
          id: texts.length,
          text: text,
          base_rate: prediction.explainer_base,
          features: prediction.explainer_values,
        },
      ]),
    );

    setWaterfallSelectedTextId(texts.length);

    console.log({
      id: texts.length,
      text: text,
      base_rate: prediction.explainer_base,
      features: prediction.explainer_values,
    });
  }

  const [serverResults, setServerResults] = useState(null);

  const [waterfallSelectedTextId, setWaterfallSelectedTextId] = useState(
    texts[0].id,
  );

  const probability = serverResults
    ? +Math.floor(serverResults?.prob_ai * 100).toFixed(0)
    : null;
  const prediction = serverResults ? serverResults.prob_ai >= threshold : null;

  const resultColor =
    prediction === null ? "" : prediction ? "error" : "success";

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
          <Box spacing={2} sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
            <Box
              sx={{ minWidth: isMobile ? "100%" : "400px", flexGrow: 9 ** 9 }}
            >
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
                submitHandler={async (values) => {
                  setServerResults(null);

                  try {
                    const serverResults = await api.predict(values.text);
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

                  <Box sx={{ display: "flex" }}>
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
                flexGrow: 1,
              }}
            >
              <Stack sx={{ textAlign: "center" }}>
                <Stack spacing={1}>
                  <Typography sx={{ contain: "inline-size" }}>
                    Confidence in AI-generation:
                  </Typography>
                  <Typography
                    color={resultColor}
                    variant="h2"
                  >{`${serverResults ? probability : "--"}%`}</Typography>
                  <Typography>Prediction:</Typography>
                  <Typography color={resultColor}>
                    <strong>{`${prediction === null ? "--" : prediction ? "AI-generated" : "Human-authored"}`}</strong>
                  </Typography>
                </Stack>

                <LabeledSlider
                  label="Threshold"
                  value={threshold}
                  onChange={(e) => setThreshold(+e.target.value)}
                  valueToText={(v) => (v * 100).toFixed(0) + "%"}
                  step={0.01}
                  min={0}
                  max={1}
                  sx={{ minWidth: "150px", textAlign: "left" }}
                />
              </Stack>
            </Box>
          </Box>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h5">Which threshold should I use?</Typography>

            <Typography>
              Below is an evaluation of the model on 2,000 unseen texts. Drag
              the slider or the graph handle below to change the threshold and
              to observe the resultant changes to the prediction's metrics. By
              default the histogram shows the percentages of these texts within
              their individual classes, but you can also choose to show the raw
              counts if you wish.
            </Typography>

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
            <Typography variant="h5">
              Why did the model return these results?
            </Typography>

            <Typography>
              You've submitted {texts.length - 1} texts so far. Below is a waterfall graph depicting a SHAP analysis of how each feature contributed to the final score. Use the chips below to select the text you want the waterfall to show (an example text has already been provided), then hover over the bars to obtain further detail on the contributions of each feature. Drag the slider to choose how verbose a description you wish to receive.
            </Typography>

            <ShapWaterfall
              texts={texts}
              textId={waterfallSelectedTextId}
              onTextIdChange={(id) => setWaterfallSelectedTextId(id)}
            />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
