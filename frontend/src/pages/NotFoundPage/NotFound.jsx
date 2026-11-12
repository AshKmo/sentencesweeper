import { Link } from '@mui/material';
import { Link as RouterLink } from "react-router-dom";
import {
  Typography
} from "@mui/material";

// default page for 404 errors on the frontend
export default function NotFoundPage() {
  return (
    <Typography>
      Page not found; <Link component={RouterLink} to="/">click here to return home</Link>
    </Typography>
  );
}