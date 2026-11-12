import { useState } from "react";
import { OutlinedInput, InputAdornment, IconButton, Typography } from "@mui/material";
import { ExpandLess as ExpandLessIcon, ExpandMore as ExpandMoreIcon } from "@mui/icons-material";

// an expandable box for showing the user's text entries
export default function ExpandableTextBox({ value, sx, ...rest }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <OutlinedInput
      {...rest}

      value={value}

      sx={{
        overflow: "hidden",
        ...sx
      }}

      inputComponent={Typography}
      inputProps={{
        noWrap: !expanded,
        children: value,
      }}

      multiline={expanded}

      endAdornment={
        <InputAdornment position="end">
          <IconButton
            aria-label={expanded ? "Show less text" : "Show more text"}
            onClick={() => setExpanded((expanded) => !expanded)}
            onMouseDown={(e) => e.preventDefault()}
            onMouseUp={(e) => e.preventDefault()}
            edge="end"
          >
            {expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </InputAdornment>
      }
    />
  );
}