import React from "react";

const AuthWaveBackground = () => (
  <div className="auth-page__wave" aria-hidden="true">
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" width="100%" height="220">
      <path
        fill="#eceef1"
        d="M0,96 C240,160 480,32 720,64 C960,96 1200,192 1440,128 L1440,220 L0,220 Z"
      />
      <path
        fill="#e3e6ec"
        d="M0,140 C280,200 520,100 760,132 C1000,164 1220,220 1440,176 L1440,220 L0,220 Z"
      />
    </svg>
  </div>
);

export default AuthWaveBackground;
