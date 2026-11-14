import { Link } from '@mui/material';
import { Link as RouterLink } from "react-router-dom";
import {
  Typography,
  Stack
} from "@mui/material";

// default page for 404 errors on the frontend
export default function NotFoundPage() {
  return (
    <Stack>
      <Typography variant="h4">Page not found</Typography>
      <Link component={RouterLink} to="/">Click here to return home</Link>
    </Stack>
  );
}