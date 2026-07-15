import React from "react";
import PropTypes from "prop-types";

const BlankLayout = ({ children }) => (
  <div className="blank-layout">
    {children}
  </div>
);

BlankLayout.propTypes = {
  children: PropTypes.node
};

export default BlankLayout;
