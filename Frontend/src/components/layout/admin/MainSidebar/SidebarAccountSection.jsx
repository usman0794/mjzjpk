import React from "react";
import { NavLink as RouteNavLink, useNavigate } from "react-router-dom";
import { Nav, NavItem, NavLink } from "shards-react";
import { useDispatch } from "react-redux";

import { useAuth } from "@/store/hooks/useAuth";
import { setMenuVisible } from "@/store/slices/layoutSlice";

// Sits at the end of the admin sidebar's nav list. Logout is a real,
// working call into the shared auth context (not a dead link) -- it clears
// the session, and RequireAuth (src/lib/RequireAuth.js) then redirects any
// protected route to /login on its own, so this just needs to call
// logout() and send the admin somewhere public.
const SidebarAccountSection = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Close the mobile sidebar once a destination is picked, otherwise it
  // stays open (covering the page) after navigating on small screens.
  const handleProfileClick = () => dispatch(setMenuVisible(false));

  const handleLogout = async (e) => {
    e.preventDefault();
    dispatch(setMenuVisible(false));
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="sidebar-account-section">
      <Nav className="flex-column">
        <NavItem>
          <NavLink tag={RouteNavLink} to="/admin/profile" onClick={handleProfileClick}>
            <div className="d-inline-block item-icon-wrapper">
              <i className="material-icons">person</i>
            </div>
            <span>Profile</span>
          </NavLink>
        </NavItem>
        <NavItem>
          <NavLink href="#" onClick={handleLogout} className="text-danger">
            <div className="d-inline-block item-icon-wrapper">
              <i className="material-icons text-danger">exit_to_app</i>
            </div>
            <span>Logout</span>
          </NavLink>
        </NavItem>
      </Nav>
    </div>
  );
};

export default SidebarAccountSection;


