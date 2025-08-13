// src/components/ErrorBoundary.jsx
import { Component } from 'react';
import { Alert, Button } from '@mui/material';

export class ErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <Alert severity="error" action={<Button onClick={()=>location.reload()}>Reload</Button>}>
        Something went wrong.
      </Alert>
    );
  }
}
