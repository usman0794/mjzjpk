import React from "react";

// Catches render-time errors anywhere in the component tree below it and
// shows a fallback UI instead of leaving the user with a blank/white
// screen. This only catches synchronous errors thrown during React's
// render/commit lifecycle (per the React error boundary spec) -- it does
// not catch errors in event handlers, async callbacks, or timers.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("Unhandled error in component tree:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary__fallback">
          <h1>Something went wrong.</h1>
          <p>Please refresh the page. If the problem persists, check the browser console for details.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
