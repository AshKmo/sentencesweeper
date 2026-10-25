import { Link } from '@mui/material';
import { Link as RouterLink } from "react-router-dom";
import {
  Typography
} from "@mui/material";

export default function NotFoundPage() {
  return (
    <Typography>
      Page not found; <Link component={RouterLink} to="/">click here to return home</Link>
    </Typography>
  );
}