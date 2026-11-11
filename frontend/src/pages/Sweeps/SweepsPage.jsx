import { Link as RouterLink } from "react-router-dom";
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
  IconButton
} from "@mui/material";
import { useAPIContext } from "../../hooks/apiContext";
import { useState, useEffect } from "react";

import {
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon
} from "@mui/icons-material";

export default function SweepsPage() {
  const api = useAPIContext();

  const [sweeps, setSweeps] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        if (api.session) {
          setSweeps(await api.getSweeps());
          setSweeps([
            {
              date: new Date(),
              text: "This is a long example text to show what happens when it wraps. This is a long example text to show what happens when it wraps. This is a long example text to show what happens when it wraps.\nThis is a long example text to show what happens when it wraps. This is a long example text to show what happens when it wraps. This is a long example text to show what happens when it wraps.",
              ai_confidence: 0.354312532346234234
            }
          ])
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
            sweeps ? (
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
            ) : <>
              <Stack sx={{alignItems: "center"}}>
                <CircularProgress />
                <Typography>Retrieving texts...</Typography>
              </Stack>
            </>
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