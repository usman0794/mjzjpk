import React from "react";
import PropTypes from "prop-types";
import classNames from "classnames";
import { Container, Navbar, NavbarBrand } from "shards-react";

import NavbarNav from "@/components/layout/MainNavbar/NavbarNav/NavbarNav";
import HeaderNavigation from "@/components/layout/MainNavbar/HeaderNavigation";
import logo from "@/assets/images/logo.svg";
import { config } from "@/config/env";

const MainNavbar = ({ stickyTop = true }) => {
  const classes = classNames(
    "main-navbar",
    "bg-white",
    stickyTop && "sticky-top"
  );

  return (
    <div className={classes}>
      <Container className="p-0">
        <Navbar
          type="light"
          className="align-items-center flex-nowrap p-0"
        >
          <NavbarBrand href="#" className="d-flex align-items-center mr-0 flex-shrink-0 border-left main-navbar__brand-link">
            <img
              id="main-logo"
              className="d-inline-block align-top mr-2 main-navbar__logo"
              src={logo}
              alt={config.APP_NAME}
            />
            <span className="font-weight-bold navbar-brand__text">
              {config.APP_NAME}
            </span>
          </NavbarBrand>

          <div className="main-navbar__spacer" />

          <NavbarNav />
        </Navbar>
      </Container>
      <HeaderNavigation />
    </div>
  );
};

MainNavbar.propTypes = {
  /**
   * Whether the main navbar is sticky to the top, or not.
   */
  stickyTop: PropTypes.bool
};

export default MainNavbar;
