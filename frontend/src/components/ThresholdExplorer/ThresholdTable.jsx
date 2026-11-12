// This file is heavily based on ThresholdTable.jsx from the Week 8 React Showcase by Ricky Dong, but with several modifications, notably the conversion to MUI components
// https://swinburne.instructure.com/courses/77371/pages/week-8

/**
 * ThresholdTable – the numbers behind the linked charts, as a table (closed by
 * default): the confusion matrix and the metrics at every 0.1 step, plus the
 * CURRENT threshold. Like every other view, it is derived from the `threshold`
 * prop during render – nothing extra is stored in state.
 */
import * as d3 from "d3";
import { confusionAt, metricsFrom } from "./metrics.js";
import { pct } from "../../helpers/chart.js";

import {
  TableContainer,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";

import {
  ExpandMore as ExpandMoreIcon
} from "@mui/icons-material";

export default function ThresholdTable({ testSet, threshold }) {
  const rowAt = (threshold) => {
    const matrix = confusionAt(testSet, threshold);
    return { threshold, ...matrix, ...metricsFrom(matrix) };
  };
  const STEPS = d3.range(1, 10).map((i) => rowAt(i / 10)); // 0.1 … 0.9, computed once

  const isCurrent = (row) => Math.abs(row.threshold - threshold) < 0.005;

  // The current threshold gets a row of its own – unless it IS one of the 0.1 steps.
  const rows = STEPS.some(isCurrent)
    ? STEPS
    : [...STEPS, rowAt(threshold)].sort((a, b) => a.threshold - b.threshold);

  return (
    <Accordion elevation={6}>
      <AccordionSummary
      expandIcon={<ExpandMoreIcon />}
      >Data Table</AccordionSummary>
      <AccordionDetails>
        <Typography variant="body2">
          Confusion matrix and metrics per threshold (2,000 test texts)
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell scope="col">Threshold</TableCell>
                {[
                  "TP",
                  "FP",
                  "FN",
                  "TN",
                  "Precision",
                  "Recall",
                  "F1",
                  "FPR",
                ].map((h) => (
                  <TableCell key={h} scope="col" className="num">
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((r) => (
                <TableRow
                  key={r.threshold}
                  className={isCurrent(r) ? "d3ml-row-current" : undefined}
                >
                  <TableCell scope="row" className="nowrap">
                    {r.threshold.toFixed(2)}
                    {isCurrent(r) && " (current)"}
                  </TableCell>
                  {[r.tp, r.fp, r.fn, r.tn].map((v, i) => (
                    <TableCell key={i} className="num">
                      {v}
                    </TableCell>
                  ))}
                  {[r.precision, r.recall, r.f1, r.fpr].map((v, i) => (
                    <TableCell key={i} className="num">
                      {pct(v)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </AccordionDetails>
    </Accordion>
  );
}
