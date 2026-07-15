import React from "react";
import { Link } from "react-router-dom";

import { useAuth } from "@/store/hooks/useAuth";
import { useLoginForm } from "@/store/hooks/useAuthForms";
import GoogleButton from "@/views/users/auth/components/GoogleButton";
import AuthWaveBackground from "@/views/users/auth/components/AuthWaveBackground";
import "@/assets/styles/Auth.css";

const Login = () => {
  const { loginWithGoogle, status } = useAuth();
  const {
    values,
    setField,
    fieldErrors,
    handleSubmit,
    isSubmitting,
    authError
  } = useLoginForm();

  const isBusy = isSubmitting || status === "pending";

  const handleGoogleLoginClick = () => {
    alert('Google Login is coming soon!');
  };

  return (
    <div className="auth-page">
      <AuthWaveBackground />

      <div className="auth-page__content">
        <Link to="/" className="auth-page__back-btn">
          <i className="material-icons">arrow_back</i> Back to Home
        </Link>
        <h1 className="auth-page__title">LOGIN</h1>
        <p className="auth-page__subtitle">Welcome back! Please enter your details.</p>

        <GoogleButton onClick={handleGoogleLoginClick} disabled={isBusy} />

        <div className="auth-form__divider">
          <span className="auth-form__divider-text">OR USE IDENTITY</span>
        </div>

        {authError && <div className="auth-form__error-banner">{authError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-form__field">
            <input
              type="email"
              className={`auth-form__input ${fieldErrors.email ? "auth-form__input--invalid" : ""}`}
              placeholder="EMAIL ADDRESS"
              value={values.email}
              onChange={setField("email")}
              aria-label="Email address"
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email && (
              <span className="auth-form__field-error">{fieldErrors.email}</span>
            )}
          </div>

          <div className="auth-form__field">
            <input
              type="password"
              className={`auth-form__input ${fieldErrors.password ? "auth-form__input--invalid" : ""}`}
              placeholder="PASSWORD"
              value={values.password}
              onChange={setField("password")}
              aria-label="Password"
              aria-invalid={Boolean(fieldErrors.password)}
            />
            {fieldErrors.password && (
              <span className="auth-form__field-error">{fieldErrors.password}</span>
            )}
          </div>

          <button type="submit" className="auth-form__submit" disabled={isBusy}>
            {isBusy ? (
              <>
                <span className="auth-spinner"></span>
                LOGGING IN...
              </>
            ) : (
              "LOGIN"
            )}
          </button>
        </form>

        <p className="auth-page__switch">
          Don&apos;t have an account? <Link to="/signup">Sign up</Link>
        </p>

        <div className="auth-page__footer">
          <svg className="auth-page__footer-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
            <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          SECURE PROTOCOL ACTIVE
        </div>
      </div>
    </div>
  );
};

export default Login;


