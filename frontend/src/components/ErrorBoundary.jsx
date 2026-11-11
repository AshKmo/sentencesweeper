import { Component } from 'react';
import { Alert, Button } from '@mui/material';

// error boundary for encapsulating errors behind fallback error pages
// this code was heavily inspired by the React example logic available at:
// https://legacy.reactjs.org/docs/error-boundaries.html
// as well as Ricky Dong's Week 8 React demo available at:
// https://swinburne.instructure.com/courses/77371/pages/week-8?module_item_id=5825494

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Error caught by ErrorBoundary:", error, info.componentStack);
  }

  reset() {
    this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    const { fallback, children } = this.props;

    if (error) {
      if (typeof fallback === 'function') return fallback(error, this.reset);

      // if a fallback page was specified, return that
      if (fallback) {
        return fallback;
      }

      return (
        <Alert severity="error">
          <p>An error occurred while trying to display this section</p>

          <Button onClick={this.reset}>Try again</Button>
        </Alert>
      );
    }

    return children;
  }
}
