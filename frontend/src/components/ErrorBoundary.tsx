import { Component, type ReactNode } from 'react';
import { Alert, Button } from '@mui/material';

interface ErrorBoundaryProps { children: ReactNode; }
interface ErrorBoundaryState { hasError: boolean; }

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => location.reload()}>Reload</Button>}
      >
        Something went wrong.
      </Alert>
    );
  }
}

export default ErrorBoundary;
