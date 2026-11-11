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
  Box
} from "@mui/material";
import { useAPIContext } from "../../hooks/apiContext";
import { useState, useEffect } from "react";

export default function SweepsPage() {
  const api = useAPIContext();

  const [sweeps, setSweeps] = useState([]);

  useEffect(() => {
    try {
      setSweeps(api.getSweeps());
    } catch (e) {
    }
  }, []);

  return (
    <Stack>
      <Typography variant="h4">My Sweeps</Typography>

      <Card>
        <CardContent>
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
                {
                }
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Stack>
  );
}
