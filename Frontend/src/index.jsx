import React from "react";
import { createRoot } from "react-dom/client";
import App from "@/App";
import ErrorBoundary from "@/ErrorBoundary";

import { Provider } from "react-redux";
import { store } from "@/store";

// React error boundaries only catch errors thrown during render/commit.
// Errors thrown inside async callbacks (timers, requestAnimationFrame,
// event handlers, etc. -- e.g. from a third-party animation library) are
// not caught by React and would otherwise surface only as an unhandled
// exception in the console. Logging them here keeps that failure mode
// visible without letting it break anything else on the page.
window.addEventListener("error", (event) => {
  // eslint-disable-next-line no-console
  console.error("Unhandled window error:", event.error || event.message);
});
window.addEventListener("unhandledrejection", (event) => {
  // eslint-disable-next-line no-console
  console.error("Unhandled promise rejection:", event.reason);
});

const container = document.getElementById("root");
const root = createRoot(container);
root.render(
  <ErrorBoundary>
    <Provider store={store}>
      <App />
    </Provider>
  </ErrorBoundary>,
);
