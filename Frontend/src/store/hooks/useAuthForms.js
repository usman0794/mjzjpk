import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/store/hooks/useAuth";
import { login as loginThunk, signup as signupThunk } from "@/store/slices/authSlice";
import {
  validateEmail,
  validatePassword,
  validateName,
  validatePasswordConfirmation,
  validateGender,
  validatePhone
} from "@/views/users/auth/model";

export function useLoginForm() {
  const { login, status, error: authError, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const setField = (field) => (event) => {
    setValues(prev => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = {
      email: validateEmail(values.email),
      password: validatePassword(values.password)
    };
    setFieldErrors(errors);
    if (errors.email || errors.password) return;

    const result = await login(values);
    if (loginThunk.fulfilled.match(result)) {
      let redirectTo = location.state?.from?.pathname;
      if (!redirectTo || redirectTo === "/") {
        redirectTo = result.payload?.user?.role === "admin" ? "/admin/dashboard" : "/dashboard";
      }
      navigate(redirectTo, { replace: true });
    }
  };

  return {
    values,
    setField,
    fieldErrors,
    handleSubmit,
    isSubmitting: status === "pending",
    authError
  };
}

export function useSignupForm() {
  const { signup, status, error: authError, clearError } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    passwordConfirmation: "",
    gender: "",
    countryCode: "+92",
    phonePart: ""
  });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    return () => {
      clearError();
    };
  }, [clearError]);

  const setField = (field) => (event) => {
    setValues(prev => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const phoneNumberStr = values.phonePart ? `${values.countryCode}${values.phonePart}` : "";
    const errors = {
      name: validateName(values.name),
      email: validateEmail(values.email),
      password: validatePassword(values.password),
      passwordConfirmation: validatePasswordConfirmation(values.password, values.passwordConfirmation),
      gender: validateGender(values.gender),
      phoneNumber: validatePhone(phoneNumberStr)
    };
    setFieldErrors(errors);
    if (Object.values(errors).some(Boolean)) return;

    // ✅ FIX: Backend registerUser expects 'fullName', not 'name'.
    // Map name -> fullName before sending to the signup thunk.
    const submitValues = {
      ...values,
      fullName: values.name,       // ✅ renamed for backend
      phoneNumber: phoneNumberStr
    };

    const result = await signup(submitValues);
    if (signupThunk.fulfilled.match(result)) {
      navigate("/dashboard", { replace: true });
    }
  };

  return {
    values,
    setField,
    fieldErrors,
    handleSubmit,
    isSubmitting: status === "pending",
    authError
  };
}
