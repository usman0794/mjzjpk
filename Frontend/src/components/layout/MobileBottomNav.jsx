import React from "react";
import { Link, useLocation } from "react-router-dom";

import { isActivePath } from "@/utils/isActivePath";

// Targets mirror HeaderNavigation.js (desktop) exactly, including which
// paths count as "still on this tab" for sub-routes (e.g. /report-details/:id
// or /profile/edit-profile). Previously this list pointed at routes that
// don't exist in routes.js (/blog-overview, /user-profile-lite) -- likely
// leftover template boilerplate that was never wired to this app's actual
// routes -- so every tap silently 404'd instead of navigating.
const bottomNavItems = [
  { title: "Home", icon: "home", paths: ["/dashboard"] },
  { title: "Search", icon: "search", paths: ["/search"] }
];

const bottomNavItemsRight = [
  { title: "Reports", icon: "assignment", paths: ["/my-reports", "/report-details", "/add-report"] },
  { title: "Profile", icon: "person", paths: ["/profile"] }
];

const MobileBottomNav = () => {
  const location = useLocation();
  const isActive = paths => isActivePath(location.pathname, paths);

  return (
    <nav className="mobile-bottom-nav d-lg-none">
      <div className="mobile-bottom-nav__group">
        {bottomNavItems.map(item => (
          <Link
            key={item.title}
            to={item.paths[0]}
            className={
              isActive(item.paths)
                ? "mobile-bottom-nav__item mobile-bottom-nav__item--active"
                : "mobile-bottom-nav__item"
            }
          >
            <i className="material-icons">{item.icon}</i>
            <span>{item.title}</span>
          </Link>
        ))}
      </div>

      <div className="mobile-bottom-nav__fab-slot">
        {/* Was a dead href="#" anchor. This is the same destination as the
            desktop Reports dropdown's "Add Report" item, so it's a real
            router Link (SPA navigation, not a full page reload) rather than
            an anchor tag. /add-report is a RequireAuth route, same as
            desktop, so a signed-out tap lands on /login first. */}
        <Link to="/add-report" className="mobile-bottom-nav__fab" aria-label="Add new">
          <i className="material-icons">add</i>
        </Link>
      </div>

      <div className="mobile-bottom-nav__group">
        {bottomNavItemsRight.map(item => (
          <Link
            key={item.title}
            to={item.paths[0]}
            className={
              isActive(item.paths)
                ? "mobile-bottom-nav__item mobile-bottom-nav__item--active"
                : "mobile-bottom-nav__item"
            }
          >
            <i className="material-icons">{item.icon}</i>
            <span>{item.title}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default MobileBottomNav;

