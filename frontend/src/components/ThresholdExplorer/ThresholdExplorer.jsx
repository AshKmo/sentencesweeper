// This file is heavily based on ThresholdExplorer.jsx from the Week 8 React Showcase by Ricky Dong, with heavy modifications for our use case
// https://swinburne.instructure.com/courses/77371/pages/week-8

/**
 * ThresholdExplorer – LINKED VIEWS driven by ONE piece of React state.
 *
 * A classifier gives every text a score; the THRESHOLD decides where
 * "human-authored" ends and "AI-generated" begins. Drag it in the histogram, use the
 * slider or the arrow keys, pick a preset, or click a point on either curve:
 * every view re-renders from the same `threshold` value (one-way data flow).
 *
 * Pattern: D3 calculates, React renders
 * D3 also lends two *behaviours* that never touch the DOM: d3.drag (in
 * ScoreHistogram) and d3.timer (the animated presets below).
 */
import { useCallback, useEffect, useRef, useState, useId } from 'react';
import * as d3 from 'd3';
import {
  averagePrecision, bestF1Threshold, confusionAt, metricsFrom, rocAuc, thresholdCurve, thresholdForRecall,
} from './metrics.js';
import { prefersReducedMotion } from '../../helpers/chart.js';
import ScoreHistogram from './ScoreHistogram.jsx';
import ConfusionMatrix from './ConfusionMatrix.jsx';
import MetricTiles from './MetricTiles.jsx';
import MetricCurve from './MetricCurve.jsx';
import ThresholdTable from './ThresholdTable.jsx';
import {
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
  Slider,
  Chip,
  Grid,
  ToggleButtonGroup,
  ToggleButton
} from "@mui/material"
import LabeledSlider from '../LabeledSlider.jsx';
import { useAPIContext } from '../../hooks/apiContext.jsx';

export default function ThresholdExplorer({threshold, setThreshold, testSet}) {
  const CURVE = thresholdCurve(testSet); // every possible operating point
  const AUC = rocAuc(CURVE);
  const AP = averagePrecision(CURVE);
  const BASELINE = metricsFrom(confusionAt(testSet, 0.5));
  const PRESETS = [
    { label: 'Default', value: 0.5 },
    { label: 'Best F1', value: bestF1Threshold(testSet) },
    { label: 'Catch 95% of AI-generated', value: thresholdForRecall(testSet, 0.95) },
  ];

  const POSITIVES = testSet.filter((d) => d.label === 1).length; // 160
  const PREVALENCE = POSITIVES / testSet.length; // 0.16

  const [mode, setMode] = useState('share'); // histogram y: 'share' of class | raw 'count'
  const timerRef = useRef(null); // the running preset animation, if any

  // Derived data: cheap to compute, so we simply recompute on every render.
  const matrix = confusionAt(testSet, threshold);
  const metrics = metricsFrom(matrix);
  // The curves' operating point. When NOTHING is flagged (tp + fp = 0) precision is 0 / 0:
  // the tiles report 0 (like sklearn's precision_score, zero_division=0), but the PR curve
  // starts at precision 1 (like precision_recall_curve) – so the dot uses 1 to stay on it.
  const noneFlagged = matrix.tp + matrix.fp === 0;
  const operating = { fpr: metrics.fpr, tpr: metrics.recall, precision: noneFlagged ? 1 : metrics.precision };

  // useCallback keeps the function identity stable, so ScoreHistogram's drag
  // effect doesn't re-bind on every render. Any manual change cancels an animation.
  const changeThreshold = useCallback((value) => {
    timerRef.current?.stop();
    setThreshold(value);
  }, []);

  // Animate to a preset: d3.timer calls us every frame with the elapsed ms.
  function animateTo(target) {
    timerRef.current?.stop();
    if (prefersReducedMotion()) {
      setThreshold(target); // no animation for users who asked for less motion
      return;
    }
    const from = threshold;
    const ease = d3.easeCubicInOut;
    timerRef.current = d3.timer((elapsed) => {
      const t = Math.min(1, elapsed / 700);
      setThreshold(from + (target - from) * ease(t));
      if (t === 1) timerRef.current.stop();
    });
  }
  useEffect(() => () => timerRef.current?.stop(), []); // stop the timer on unmount

  return (
    <Stack sx={{justifyContent: "center"}}>
      <Box sx={{display: "flex", flexWrap: "wrap", columnGap: 4}}>
        <Box sx={{width: "200px"}}>
          <LabeledSlider label="Threshold" value={threshold} valueToText={v => v.toFixed(2)} step={0.01} min={0} max={1} onChange={e => setThreshold(+e.target.value)} />
        </Box>

        <Box sx={{display: "flex", gap: 1, flexWrap: "wrap", alignItems: "center"}}>
          {PRESETS.map((p) => (
            <Chip variant="outlined" key={p.label} label={`${p.label} (${p.value.toFixed(2)})`} onClick={() => animateTo(p.value)} />
          ))}
        </Box>
      </Box>

      <ToggleButtonGroup value={mode} exclusive onChange={(e, value) => setMode(value)}>
        <ToggleButton value="share">% of class</ToggleButton>
        <ToggleButton value="count">Raw counts</ToggleButton>
      </ToggleButtonGroup>

      <MetricTiles metrics={metrics} baseline={BASELINE} />

      <ScoreHistogram rows={testSet} threshold={threshold} onThresholdChange={changeThreshold} mode={mode} matrix={matrix} />

      {/* <div className="d3ml-linked-grid">
        <ConfusionMatrix matrix={matrix} />
        <MetricCurve points={CURVE} onPick={changeThreshold} title="ROC curve" xKey="fpr" yKey="tpr" curve={d3.curveLinear}
          xLabel="False-positive rate" yLabel="True-positive rate" operating={operating}
          reference={{ type: 'diagonal', label: 'random guess' }} summary={`AUC = ${AUC.toFixed(3)}`} />
        <MetricCurve points={CURVE} onPick={changeThreshold} title="Precision–recall curve" xKey="tpr" yKey="precision" curve={d3.curveStepBefore}
          xLabel="Recall" yLabel="Precision" operating={operating}
          reference={{ type: 'horizontal', y: PREVALENCE, label: `no skill = ${Math.round(PREVALENCE * 100)}% AI-generated` }}
          summary={`AP = ${AP.toFixed(3)}`} />
      </div>
      <p className="small muted m-0">Click a point on either curve to use its threshold.</p> */}

      <ThresholdTable threshold={threshold} testSet={testSet} />
    </Stack>
  );
}