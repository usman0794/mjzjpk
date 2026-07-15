import React from "react";
import PropTypes from "prop-types";
import { Navbar, NavbarBrand } from "shards-react";
import { useDispatch } from "react-redux";
import { toggleSidebar } from "@/store/slices/layoutSlice";
import shardsLogo from "@/assets/images/logo.svg";

const SidebarMainNavbar = ({ hideLogoText = false }) => {
  const dispatch = useDispatch();

  const handleToggleSidebar = (e) => {
    e.preventDefault();
    dispatch(toggleSidebar());
  };

  return (
    <div className="main-navbar">
      <Navbar
        className="align-items-stretch bg-white flex-md-nowrap border-bottom p-0"
        type="light"
      >
        <NavbarBrand
          className="w-100 mr-0"
          href="#"
          style={{ lineHeight: "25px" }}
        >
          <div className="d-table m-auto">
            <img
              id="main-logo"
              className="d-inline-block align-top mr-1"
              style={{ maxWidth: "25px" }}
              src={shardsLogo}
              alt="MjzjPk"
            />
            {!hideLogoText && (
              <span className="d-none d-md-inline ml-1">
                MjzjPk
              </span>
            )}
          </div>
        </NavbarBrand>
        {/* eslint-disable-next-line */}
        <a
          className="toggle-sidebar d-sm-inline d-md-none d-lg-none"
          onClick={handleToggleSidebar}
        >
          <i className="material-icons">&#xE5C4;</i>
        </a>
      </Navbar>
    </div>
  );
};

SidebarMainNavbar.propTypes = {
  hideLogoText: PropTypes.bool
};

export default SidebarMainNavbar;
