import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Nav,
  NavItem,
  NavLink,
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
  Collapse
} from "shards-react";

import { isActivePath } from "@/utils/isActivePath";

const HeaderNavigation = () => {
  const [openMenu, setOpenMenu] = useState(null);
  const location = useLocation();

  const toggleMenu = menu => {
    setOpenMenu(openMenu === menu ? null : menu);
  };

  const isActive = paths => isActivePath(location.pathname, paths);

  return (
    <div className="header-navbar collapse d-lg-flex p-0 bg-white border-top">
      <Container>
        <Row>
          <Col>
            <Nav tabs className="border-0 flex-column flex-lg-row">
              <NavItem>
                <NavLink tag={Link} to="/dashboard" className={isActive(["/dashboard"]) ? "nav-link d-flex align-items-center active" : "nav-link d-flex align-items-center"}>
                  <i className="material-icons mr-1">home</i> <span>Home</span>
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink tag={Link} to="/search" className={isActive(["/search"]) ? "nav-link d-flex align-items-center active" : "nav-link d-flex align-items-center"}>
                  <i className="material-icons mr-1">search</i> <span>Search</span>
                </NavLink>
              </NavItem>
              <NavItem tag={Dropdown} toggle={() => toggleMenu("reports")} className="nav-item">
                <DropdownToggle caret tag={NavLink} className={isActive(["/my-reports", "/report-details", "/add-report"]) ? "nav-link d-flex align-items-center active" : "nav-link d-flex align-items-center"}>
                  <i className="material-icons mr-1">description</i> <span>Reports</span>
                </DropdownToggle>
                <Collapse tag={DropdownMenu} open={openMenu === "reports"} className="dropdown-menu-small">
                  <DropdownItem tag={Link} to="/my-reports" onClick={() => toggleMenu(null)}>My Reports</DropdownItem>
                  <DropdownItem tag={Link} to="/add-report" onClick={() => toggleMenu(null)}>Add Report</DropdownItem>
                </Collapse>
              </NavItem>
              <NavItem>
                <NavLink tag={Link} to="/profile" className={isActive(["/profile"]) ? "nav-link d-flex align-items-center active" : "nav-link d-flex align-items-center"}>
                  <i className="material-icons mr-1">person</i> <span>Profile</span>
                </NavLink>
              </NavItem>
              <NavItem>
                <NavLink tag={Link} to="/support" className={isActive(["/support"]) ? "nav-link d-flex align-items-center active" : "nav-link d-flex align-items-center"}>
                  <i className="material-icons mr-1">help_outline</i> <span>Support</span>
                </NavLink>
              </NavItem>

              <NavItem tag={Dropdown} toggle={() => toggleMenu("resources")} className="nav-item">
                <DropdownToggle caret tag={NavLink} className={isActive([]) ? "nav-link d-flex align-items-center active" : "nav-link d-flex align-items-center"}>
                  <i className="material-icons mr-1">category</i> <span>Resources</span>
                </DropdownToggle>
                <Collapse tag={DropdownMenu} open={openMenu === "resources"} className="dropdown-menu-small">
                  <DropdownItem href="#" onClick={() => toggleMenu(null)}>Documentation</DropdownItem>
                </Collapse>
              </NavItem>
            </Nav>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default HeaderNavigation;

