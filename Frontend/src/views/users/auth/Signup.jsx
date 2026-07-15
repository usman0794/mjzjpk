import React from "react";
import { Link } from "react-router-dom";

import { useAuth } from "@/store/hooks/useAuth";
import { useSignupForm } from "@/store/hooks/useAuthForms";
import { countryCodeOptions } from "@/utils/constants";
import GoogleButton from "@/views/users/auth/components/GoogleButton";
import AuthWaveBackground from "@/views/users/auth/components/AuthWaveBackground";
import "@/assets/styles/Auth.css";

const Signup = () => {
  const { loginWithGoogle, status } = useAuth();
  const {
    values,
    setField,
    fieldErrors,
    handleSubmit,
    isSubmitting,
    authError
  } = useSignupForm();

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
        <h1 className="auth-page__title">SIGN UP</h1>
        <p className="auth-page__subtitle">Create an account to get started.</p>

        <GoogleButton
          onClick={handleGoogleLoginClick}
          disabled={isBusy}
          label="Continue with Google"
        />

        <div className="auth-form__divider">
          <span className="auth-form__divider-text">OR USE IDENTITY</span>
        </div>

        {authError && <div className="auth-form__error-banner">{authError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="auth-form__field">
            <input
              type="text"
              className={`auth-form__input ${fieldErrors.name ? "auth-form__input--invalid" : ""}`}
              placeholder="FULL NAME"
              value={values.name}
              onChange={setField("name")}
              aria-label="Full name"
              aria-invalid={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name && (
              <span className="auth-form__field-error">{fieldErrors.name}</span>
            )}
          </div>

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

          <div className="auth-form__row">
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

            <div className="auth-form__field">
              <input
                type="password"
                className={`auth-form__input ${fieldErrors.passwordConfirmation ? "auth-form__input--invalid" : ""}`}
                placeholder="CONFIRM PASSWORD"
                value={values.passwordConfirmation}
                onChange={setField("passwordConfirmation")}
                aria-label="Confirm password"
                aria-invalid={Boolean(fieldErrors.passwordConfirmation)}
              />
              {fieldErrors.passwordConfirmation && (
                <span className="auth-form__field-error">{fieldErrors.passwordConfirmation}</span>
              )}
            </div>
          </div>

          <div className="auth-form__row">
            <div className="auth-form__field" style={{ flex: '0 0 35%' }}>
              <select
                className={`auth-form__input ${fieldErrors.gender ? "auth-form__input--invalid" : ""}`}
                value={values.gender}
                onChange={setField("gender")}
                aria-label="Gender"
                aria-invalid={Boolean(fieldErrors.gender)}
                style={{ color: values.gender ? "#1c2333" : "#a7adba", textTransform: "uppercase" }}
              >
                <option value="" disabled>GENDER</option>
                <option value="male">MALE</option>
                <option value="female">FEMALE</option>
                <option value="other">OTHER</option>
              </select>
              {fieldErrors.gender && (
                <span className="auth-form__field-error">{fieldErrors.gender}</span>
              )}
            </div>

            <div className="auth-form__field" style={{ flex: '1' }}>
              <div style={{ display: 'flex' }}>
                <select
                  className="auth-form__input"
                  style={{ width: 'auto', borderRight: 'none', borderTopRightRadius: '0', borderBottomRightRadius: '0' }}
                  value={values.countryCode}
                  onChange={setField("countryCode")}
                  aria-label="Country Code"
                >
                  {countryCodeOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.value}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  className={`auth-form__input ${fieldErrors.phoneNumber ? "auth-form__input--invalid" : ""}`}
                  style={{ flex: 1, borderTopLeftRadius: '0', borderBottomLeftRadius: '0' }}
                  placeholder="PHONE NUMBER"
                  value={values.phonePart}
                  onChange={(e) => setField("phonePart")({ target: { value: e.target.value.replace(/\D/g, '') } })}
                  aria-label="Phone number"
                  aria-invalid={Boolean(fieldErrors.phoneNumber)}
                />
              </div>
              {fieldErrors.phoneNumber && (
                <span className="auth-form__field-error">{fieldErrors.phoneNumber}</span>
              )}
            </div>
          </div>

          <button type="submit" className="auth-form__submit" disabled={isBusy}>
            {isBusy ? (
              <>
                <span className="auth-spinner"></span>
                CREATING ACCOUNT...
              </>
            ) : (
              "SIGN UP"
            )}
          </button>
        </form>

        <p className="auth-page__switch">
          Already have an account? <Link to="/login">Login</Link>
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

export default Signup;


