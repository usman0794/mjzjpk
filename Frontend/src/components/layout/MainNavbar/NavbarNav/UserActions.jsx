import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Dropdown,
  DropdownToggle,
  DropdownMenu,
  DropdownItem,
  Collapse,
  NavItem,
  NavLink
} from "shards-react";

import { useAuth } from "@/store/hooks/useAuth";
import Avatar from "@/components/common/Avatar";

// Removed hardcoded GITHUB_AVATAR

// react-router-dom v6's <Link> is implemented with React.forwardRef, so
// `typeof Link === "object"`. shards-react's PropTypes definition for the
// `tag` prop only recognizes `typeof === "function"` as a valid component
// reference (it predates forwardRef-based router links), so passing Link
// directly trips a spurious "Invalid prop `tag`" warning even though the
// pattern renders correctly. This plain function wrapper has
// `typeof === "function"` and satisfies the check while forwarding props
// through to Link unchanged.
const RouterLinkTag = props => <Link {...props} />;

class UserActionsBase extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      visible: false
    };

    this.toggleUserActions = this.toggleUserActions.bind(this);
    this.handleLogout = this.handleLogout.bind(this);
  }

  toggleUserActions() {
    this.setState({
      visible: !this.state.visible
    });
  }

  async handleLogout(event) {
    event.preventDefault();
    await this.props.onLogout();
    this.props.navigate("/login", { replace: true });
  }

  render() {
    const avatarSrc = this.props.userAvatar;

    return (
      <NavItem tag={Dropdown} caret toggle={this.toggleUserActions} className="border-left d-flex align-items-center navbar-nav-item--bordered">
        <DropdownToggle caret tag={NavLink} className="text-nowrap px-3">
          <Avatar src={avatarSrc} name={this.props.userName} size={40} className="mr-2" />
          <span>{this.props.userName}</span>
        </DropdownToggle>
        <Collapse tag={DropdownMenu} right small open={this.state.visible}>
          <DropdownItem tag={RouterLinkTag} to="/profile" onClick={this.toggleUserActions}>
            <i className="material-icons">&#xE7FD;</i> Profile
          </DropdownItem>
          <DropdownItem divider />
          <DropdownItem tag={RouterLinkTag} to="/change-password" onClick={this.toggleUserActions}>
            <i className="material-icons">&#xE897;</i> Change Password
          </DropdownItem>
          <DropdownItem divider />
          <DropdownItem href="#" onClick={this.handleLogout} className="text-danger">
            <i className="material-icons text-danger">&#xE879;</i> Logout
          </DropdownItem>
        </Collapse>
      </NavItem>
    );
  }
}

// Shown in the navbar when nobody is logged in: an outline "Login" button
// and a solid-blue "Sign Up" button, both with a person icon — matching
// the design spec screenshot (two pill-shaped buttons, right-aligned).
const GuestActions = () => (
  <NavItem className="border-left d-flex align-items-center navbar-nav-item--bordered px-3 guest-actions">
    <Link to="/login" className="btn btn-outline-primary btn-sm guest-actions__login text-nowrap mr-2">
      <i className="material-icons guest-actions__icon">person</i>
      Login
    </Link>
    <Link to="/signup" className="btn btn-primary btn-sm guest-actions__signup text-nowrap">
      <i className="material-icons guest-actions__icon">person</i>
      Sign Up
    </Link>
  </NavItem>
);

// Functional wrapper: hooks (useAuth, useNavigate) can only be called from
// function components, but the dropdown's open/close state is simplest to
// keep as local class state (matches the original implementation) rather
// than rewriting the whole menu. This wrapper supplies the two things the
// class needs from hooks as plain props.
const UserActions = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <GuestActions />;
  }

  return (
    <UserActionsBase
      userName={user?.fullName || user?.name || "Account"}
      userAvatar={user?.avatar || user?.profilePic || null}
      onLogout={logout}
      navigate={navigate}
    />
  );
};

export default UserActions;


