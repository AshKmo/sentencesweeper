import {
  Typography,
  Box,
  Slider
} from "@mui/material";

// a slider with an in-built label, based on the MUI slider
export default function LabeledSlider({label, value, valueToText, step, min, max, onChange, ...props}) {
  return (
    <Box {...props}>
      <label>
        <Typography>{label}: <strong>{(valueToText || (v => v))(value)}</strong></Typography>
        <Slider value={value} step={step} min={min} max={max} onChange={onChange} />
      </label>
    </Box>
  );
}