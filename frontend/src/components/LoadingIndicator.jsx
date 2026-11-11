import {
  Stack,
  CircularProgress,
  Typography
} from "@mui/material";

export default function LoadingIndicator({children, ...props}) {
  return (
    <Stack {...props} sx={{alignItems: "center"}}>
      <CircularProgress />
      <Typography>{children}</Typography>
    </Stack>
  );
}