import React, { useState } from "react";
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

// react-router-dom v6's <NavLink> is implemented with React.forwardRef, so
// `typeof RouteNavLink === "object"`. shards-react's PropTypes definition
// for the `tag` prop only recognizes `typeof === "function"` as a valid
// component reference (it predates forwardRef-based router links), so
// passing RouteNavLink directly trips a spurious "Invalid prop `tag`"
// warning even though the pattern renders correctly. This plain function
// wrapper has `typeof === "function"` and satisfies the check while
// forwarding props through to RouteNavLink unchanged.
const RouterLinkTag = props => <Link {...props} />;

// Navbar avatar dropdown, top-right of every admin page. Trimmed down to
// just the two real destinations the admin sidebar's own account section
// also exposes (Profile / Logout) -- see SidebarAccountSection.js, which
// this mirrors so the two "profile & logout" surfaces in the admin layout
// (navbar avatar dropdown, sidebar footer) can't drift out of sync.
const UserActions = () => {
  const [visible, setVisible] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const toggleUserActions = () => setVisible(!visible);

  const handleLogout = async (e) => {
    e.preventDefault();
    await logout();
    navigate("/login", { replace: true });
  };

  const userName = user?.fullName || user?.name || "Admin";

  const avatarSrc = user?.avatar;

  return (
    <NavItem tag={Dropdown} caret toggle={toggleUserActions}>
      <DropdownToggle caret tag={NavLink} className="text-nowrap px-3">
        <Avatar src={avatarSrc} name={userName} size={40} className="mr-2" />
        <span>{userName}</span>
      </DropdownToggle>
      <Collapse tag={DropdownMenu} right small open={visible}>
        <DropdownItem tag={RouterLinkTag} to="/admin/profile">
          <i className="material-icons">&#xE7FD;</i> Profile
        </DropdownItem>
        <DropdownItem divider />
        <DropdownItem href="#" onClick={handleLogout} className="text-danger">
          <i className="material-icons text-danger">&#xE879;</i> Logout
        </DropdownItem>
      </Collapse>
    </NavItem>
  );
};

export default UserActions;
