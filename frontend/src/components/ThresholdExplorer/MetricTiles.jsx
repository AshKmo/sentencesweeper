// MetricTiles.jsx from the Week 8 React Showcase by Ricky Dong
// https://swinburne.instructure.com/courses/77371/pages/week-8

/**
 * MetricTiles – five stat tiles. Sometimes the best "chart" is just a number.
 *
 * Each tile also shows the change compared with the default threshold (0.5),
 * coloured by whether that change is GOOD (for FPR, lower is better).
 */

import {
  Box,
  Paper,
  Typography,
  LinearProgress,
  Stack,
  Grid
} from "@mui/material";
import { SouthEast as ArrowDownRight, NorthEast as ArrowUpRight } from '@mui/icons-material';
import { pct } from '../../helpers/chart.js';

const TILES = [
  { key: 'accuracy', label: 'Accuracy', hint: 'All correct ÷ all URLs', higherIsBetter: true },
  { key: 'precision', label: 'Precision', hint: 'Flagged URLs that really were phishing', higherIsBetter: true },
  { key: 'recall', label: 'Recall (TPR)', hint: 'Phishing URLs we caught', higherIsBetter: true },
  { key: 'f1', label: 'F1 score', hint: 'Harmonic mean of precision and recall', higherIsBetter: true },
  { key: 'fpr', label: 'False-positive rate', hint: 'Legitimate URLs we wrongly blocked', higherIsBetter: false },
];

export default function MetricTiles({ metrics, baseline }) {
  return (
    <Grid container spacing={2} className="d3ml-tiles" aria-label="Metrics at the current threshold">
      {TILES.map((tile) => {
        const value = metrics[tile.key];
        const delta = value - baseline[tile.key];
        const points = Math.abs(delta * 100).toFixed(1);
        const flat = points === '0.0';
        const good = delta > 0 === tile.higherIsBetter;
        const Arrow = delta > 0 ? ArrowUpRight : ArrowDownRight;
        return (
          <Grid size={1} key={tile.key} className="d3ml-tile" title={tile.hint} sx={{minWidth: "140px"}}>
            <Paper elevation={6} sx={{padding: 1}}>
              <Stack spacing={0.5}>
                <Typography variant="body2" className="d3ml-tile-label">{tile.label}</Typography>
                <Typography variant="h5"><strong className="d3ml-tile-value">{pct(value)}</strong></Typography>
                {/* A thin meter under the number: the value as a proportion of 100% */}
                <LinearProgress className="d3ml-meter" aria-hidden="true" variant="determinate" value={value * 100} />
                <Stack direction="horizontal">
                  <Typography variant="caption" color={flat ? undefined : good ? "success" : "error"}>{flat ? 'Same as at 0.50' : (
                    <>
                      <Arrow fontSize="inherit" aria-hidden="true" />
                      {delta > 0 ? '+' : '−'}{points} pts vs 0.50
                    </>
                  )}</Typography>
                </Stack>
              </Stack>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
}
