import React, { useEffect } from "react";
import { NavItem, NavLink, Badge } from "shards-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchNotifications } from "@/store/slices/notificationsSlice";

const Notifications = () => {
  const dispatch = useDispatch();
  const { unreadCount, status } = useSelector((state) => state.notifications);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchNotifications({ page: 1, limit: 10 }));
    }
  }, [status, dispatch]);

  return (
    <NavItem className="border-left dropdown notifications d-flex align-items-center navbar-nav-item--bordered">
      <NavLink
        tag={Link}
        to="/notifications"
        className="nav-link-icon text-center"
      >
        <div className="nav-link-icon__wrapper">
          <i className="material-icons">&#xE7F4;</i>
          {unreadCount > 0 && (
            <Badge pill theme="primary">
              {unreadCount}
            </Badge>
          )}
        </div>
      </NavLink>
    </NavItem>
  );
};

export default Notifications;
