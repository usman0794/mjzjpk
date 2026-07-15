import React from "react";
import PropTypes from "prop-types";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/store/hooks/useAuth";

const PublicGuard = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;

  if (user && user.role === 'admin') {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

PublicGuard.propTypes = {
  children: PropTypes.node
};

export default PublicGuard;
