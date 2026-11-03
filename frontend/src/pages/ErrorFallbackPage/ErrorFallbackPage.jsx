import {
  Typography,
  Link
} from "@mui/material";

export default function ErrorFallbackPage() {
  return (
    <>
      <Typography variant="h2">Whoops!</Typography>

      <Typography>An error occurred while trying to display this page. <Link href="/">Click here</Link> to return to the homepage.</Typography>
    </>
  );
}
