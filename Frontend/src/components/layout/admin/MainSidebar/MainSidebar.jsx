import React from "react";
import PropTypes from "prop-types";
import classNames from "classnames";
import { Col } from "shards-react";
import { useSelector } from "react-redux";

import SidebarMainNavbar from "./SidebarMainNavbar";
import SidebarNavItems from "./SidebarNavItems";

const MainSidebar = ({ hideLogoText = false }) => {
  const menuVisible = useSelector(state => state.layout.menuVisible);

  const classes = classNames(
    "main-sidebar",
    "px-0",
    "col-12",
    menuVisible && "open"
  );

  return (
    <Col
      tag="aside"
      className={classes}
      lg={{ size: 2 }}
      md={{ size: 3 }}
    >
      <SidebarMainNavbar hideLogoText={hideLogoText} />
      <SidebarNavItems />
    </Col>
  );
};

MainSidebar.propTypes = {
  hideLogoText: PropTypes.bool
};

export default MainSidebar;
