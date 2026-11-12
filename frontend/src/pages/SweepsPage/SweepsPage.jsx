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
  Link,
  Divider
} from "@mui/material";
import { APIError, useAPIContext } from "../../hooks/apiContext";
import { useState, useEffect } from "react";

import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from "@mui/icons-material";
import LoadingIndicator from "../../components/LoadingIndicator";
import ExpandableTextBox from "../../components/ExpandableTextBox";

import { useIsCloseToMobile } from "../../hooks/isMobile";

// page for the list of sweeps that the user previously ran
export default function SweepsPage() {
  const closeToMobile = useIsCloseToMobile();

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
            <Alert severity="error">Sweeps could not be retrieved. Reason: {sweeps.message}</Alert> : (
              sweeps.length ? (
                closeToMobile ?
                <Stack>
                  {sweeps.map((sweep) => (
                    <Stack>
                      <Typography>Date: {sweep.date.toLocaleString()}</Typography>
                      <Typography>Score: {(sweep.ai_confidence * 100).toFixed(0) + "%"}</Typography>
                      <ExpandableTextBox
                            disabled
                            value={sweep.text}
                            sx={{ width: 1, contain: "inline-size" }}
                      />
                      <Divider />
                    </Stack>
                  ))}
                </Stack>
                :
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
                        <TableCell sx={{width: 200}}>{sweep.date.toLocaleString()}</TableCell>
                        <TableCell sx={{width: 50}}>
                          {(sweep.ai_confidence * 100).toFixed(0) + "%"}
                        </TableCell>
                        <TableCell>
                          <ExpandableTextBox
                            disabled
                            value={sweep.text}
                            sx={{ width: 1, contain: "inline-size" }}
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