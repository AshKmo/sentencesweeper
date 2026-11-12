import { NavLink } from "react-router-dom";
import {
  Typography,
  Stack,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
  Card,
  CardContent,
  Box,
  Alert,
  TextField,
  CircularProgress,
  Container,
  OutlinedInput,
  InputAdornment,
  IconButton,
  Link
} from "@mui/material";
import { APIError, useAPIContext } from "../../hooks/apiContext";
import { useState, useEffect } from "react";

import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from "@mui/icons-material";
import LoadingIndicator from "../../components/LoadingIndicator";

// page for the list of sweeps that the user previously ran
export default function SweepsPage() {
  const api = useAPIContext();

  // obtain the sweeps from the server if the user is logged in
  const [sweeps, setSweeps] = useState(null);
  useEffect(() => {
    (async () => {
      try {
        if (api.session) {
          try {
            setSweeps(await api.getSweeps());
          } catch (error) {
            setSweeps(error);
          }
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  return (
    <Stack>
      <Typography variant="h4">My Sweeps</Typography>

      <Card>
        <CardContent>
          {api.session ? (
            sweeps ?
            sweeps instanceof APIError ?
            <Alert severity="error">Sweeps could not be retrieved. Reason: {sweeps}</Alert> : (
              sweeps.length ? (
              <TableContainer>
                <Table aria-label="sweeps table">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell>Score</TableCell>
                      <TableCell>Text</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {sweeps.map((sweep) => {
                      return <TableRow key={(sweep.date)}>
                        <TableCell>{sweep.date.toLocaleString()}</TableCell>
                        <TableCell>
                          {(sweep.ai_confidence * 100).toFixed(0) + "%"}
                        </TableCell>
                        <TableCell>
                          <ExpandableTextBox
                            value={sweep.text}
                            sx={{ width: 1 }}
                          />
                        </TableCell>
                      </TableRow>
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              ) : <Typography>You currently have no Sweeps under your account. Head to <Link to="/" component={NavLink}>the homepage</Link> to submit one.</Typography>
            ) : <LoadingIndicator>Loading texts...</LoadingIndicator>
          ) : (
            <Alert severity="error">
              You are not logged in; only logged-in users can view their Sweeps
            </Alert>
          )}
        </CardContent>
      </Card>
    </Stack>
  );
}

// an expandable box for showing the user's text entries
function ExpandableTextBox({ ...rest }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <OutlinedInput
      {...rest}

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