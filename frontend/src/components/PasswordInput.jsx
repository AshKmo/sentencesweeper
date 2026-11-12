import { useState } from "react";
import {
  IconButton,
  InputAdornment,
  OutlinedInput,
} from "@mui/material";
import {
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
} from "@mui/icons-material";

// a reusable password input component with show/hide functionality
export default function PasswordInput({ ...rest }) {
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