import React, { Component } from "react";
import GoogleAnalytics from "react-ga";

import { config } from "@/config/env";

GoogleAnalytics.initialize(config.GA_TRACKING_ID);

const withTracker = (WrappedComponent, options = {}) => {
  const trackPage = page => {
    // import.meta.env.PROD is Vite's own build-type flag (true only for an
    // actual `vite build`), kept as-is here rather than swapped for
    // config.IS_PRODUCTION -- the latter follows the configurable
    // VITE_ENV_MODE label, but "don't fire real analytics events from a
    // dev server" should depend on the actual build type, not on a value
    // someone could misconfigure in a .env file.
    if (!import.meta.env.PROD) {
      return;
    }

    GoogleAnalytics.set({
      page,
      ...options
    });
    GoogleAnalytics.pageview(page);
  };

  const BASENAME = config.BASENAME;

  // eslint-disable-next-line
  const HOC = class extends Component {
    componentDidMount() {
      // eslint-disable-next-line
      const page = this.props.location.pathname + this.props.location.search;
      trackPage(`${BASENAME}${page}`);
    }

    componentDidUpdate(prevProps) {
      const currentPage =
        prevProps.location.pathname + prevProps.location.search;
      const nextPage =
        this.props.location.pathname + this.props.location.search;

      if (currentPage !== nextPage) {
        trackPage(`${BASENAME}${nextPage}`);
      }
    }

    render() {
      return <WrappedComponent {...this.props} />;
    }
  };

  return HOC;
};

export default withTracker;
