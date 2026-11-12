import {
  Stack,
  CircularProgress,
  Typography
} from "@mui/material";

// a simple indicator to fill space where something is loading
export default function LoadingIndicator({children, ...props}) {
  return (
    <Stack {...props} sx={{alignItems: "center"}}>
      <CircularProgress />
      <Typography>{children}</Typography>
    </Stack>
  );
}