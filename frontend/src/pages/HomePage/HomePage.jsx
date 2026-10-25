import { Link } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Box,
  Button,
} from "@mui/material";

export default function HomePage() {
  return (
    <>
      <Typography variant="h4">Get Started</Typography>

      <Card sx={{ marginTop: 1 }}>
        <Box>
          <CardContent>
            <Box>
              <TextField
                multiline
                label="Sweep your chosen text here..."
                sx={{ width: "100%", marginBottom: 2 }}
                rows={10}
              ></TextField>

              <Box sx={{ display: "flex", justifyContent: "right" }}>
                <Button variant="contained">Sweep</Button>
              </Box>
            </Box>
          </CardContent>
        </Box>
      </Card>
    </>
  );
}
