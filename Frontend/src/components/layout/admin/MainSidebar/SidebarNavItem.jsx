import React, { useState } from "react";
import PropTypes from "prop-types";
import { NavLink as RouteNavLink, useLocation } from "react-router-dom";
import { NavItem, NavLink, Collapse } from "shards-react";
import { useDispatch } from "react-redux";
import { setMenuVisible } from "@/store/slices/layoutSlice";

// A single sub-item inside a collapsible parent (e.g. "Add New" under
// "Reports"). Kept as its own small component since it never needs the
// collapse/expand behavior the parent does.
const SidebarSubNavItem = ({ item }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const isActive = location.pathname === item.to;

  // Close the mobile sidebar once a destination is picked, otherwise it
  // stays open (covering the page) after navigating on small screens.
  const handleClick = () => dispatch(setMenuVisible(false));

  return (
    <NavItem className="sidebar-nav-item--sub">
      <NavLink 
        tag={RouteNavLink} 
        to={item.to} 
        className={`sidebar-nav-link--sub ${isActive ? "active" : ""}`}
        onClick={handleClick}
        end
      >
        {item.title}
      </NavLink>
    </NavItem>
  );
};

SidebarSubNavItem.propTypes = {
  item: PropTypes.object
};

const ItemIcon = ({ html }) =>
  html ? (
    <div
      className="d-inline-block item-icon-wrapper"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  ) : null;

// Renders one sidebar entry. Two shapes are supported:
//  - Flat link:        { title, to, htmlBefore }              -> plain NavLink
//  - Collapsible group:{ title, htmlBefore, items: [...] }    -> expandable
//    parent with a chevron, revealing its `items` (each shaped like a flat
//    link) when clicked. Mirrors the Bootstrap `.collapse` pattern used in
//    the PMPoint reference markup, but implemented with shards-react's
//    <Collapse> (already used for the navbar's user-actions dropdown)
//    since this project doesn't ship Bootstrap's JS/CSS collapse plugin.
const SidebarNavItem = ({ item }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const hasSubItems = Array.isArray(item.items) && item.items.length > 0;

  // Auto-expand a group on first render if the current route is inside it,
  // so refreshing the page while on e.g. /admin/incident-types doesn't
  // hide the very link that's active.
  const isChildActive = hasSubItems && item.items.some(sub => location.pathname === sub.to);
  const [open, setOpen] = useState(isChildActive);

  // Close the mobile sidebar once a destination is picked, otherwise it
  // stays open (covering the page) after navigating on small screens.
  const handleLinkClick = () => dispatch(setMenuVisible(false));

  if (!hasSubItems) {
    const isActive = location.pathname === item.to;
    return (
      <NavItem>
        <NavLink 
          tag={RouteNavLink} 
          to={item.to}
          className={isActive ? "active" : ""}
          onClick={handleLinkClick}
          end
        >
          <ItemIcon html={item.htmlBefore} />
          {item.title && <span>{item.title}</span>}
          <ItemIcon html={item.htmlAfter} />
        </NavLink>
      </NavItem>
    );
  }

  return (
    <NavItem tag="div" className={open ? "sidebar-nav-item--open" : ""}>
      <NavLink
        href="#"
        onClick={e => {
          e.preventDefault();
          setOpen(!open);
        }}
        aria-expanded={open}
        className="d-flex align-items-center"
      >
        <ItemIcon html={item.htmlBefore} />
        {item.title && <span className="flex-grow-1">{item.title}</span>}
        <i className="material-icons sidebar-nav-item__chevron">
          {open ? "expand_less" : "expand_more"}
        </i>
      </NavLink>
      <Collapse open={open}>
        <div className="sidebar-nav-item__sub-list">
          {item.items.map((sub, idx) => (
            <SidebarSubNavItem key={idx} item={sub} />
          ))}
        </div>
      </Collapse>
    </NavItem>
  );
};

SidebarNavItem.propTypes = {
  /**
   * The item object. Either a flat { title, to, htmlBefore, htmlAfter }
   * or a collapsible group { title, htmlBefore, items: [{ title, to }] }.
   */
  item: PropTypes.object
};

export default SidebarNavItem;
