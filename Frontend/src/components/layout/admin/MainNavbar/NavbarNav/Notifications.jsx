import React, { useState, useEffect } from "react";
import { NavItem, NavLink, Badge, Collapse, DropdownItem } from "shards-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchNotifications } from "@/store/slices/notificationsSlice";

const Notifications = () => {
  const [visible, setVisible] = useState(false);
  const dispatch = useDispatch();
  const { list, unreadCount, status } = useSelector((state) => state.notifications);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchNotifications({ page: 1, limit: 10 }));
    }
  }, [status, dispatch]);

  const toggleNotifications = () => {
    setVisible(!visible);
  };

  return (
    <NavItem className="border-right dropdown notifications">
      <NavLink
        className="nav-link-icon text-center"
        onClick={toggleNotifications}
        style={{ cursor: "pointer" }}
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
      <Collapse
        open={visible}
        className="dropdown-menu dropdown-menu-small"
      >
        {list.length > 0 ? (
          list.slice(0, 3).map((notif, idx) => (
            <DropdownItem key={idx} className={notif.isRead ? "" : "bg-light"}>
              <div className="notification__icon-wrapper">
                <div className="notification__icon">
                  <i className="material-icons">&#xE7F4;</i>
                </div>
              </div>
              <div className="notification__content">
                <span className="notification__category">{notif.title || "Notification"}</span>
                <p>
                  {notif.message}
                </p>
              </div>
            </DropdownItem>
          ))
        ) : (
          <DropdownItem>
            <div className="notification__content text-center text-muted">
              <p className="m-0 py-2">No new notifications</p>
            </div>
          </DropdownItem>
        )}
        <DropdownItem tag={Link} to="/admin/notifications" className="notification__all text-center">
          View all Notifications
        </DropdownItem>
      </Collapse>
    </NavItem>
  );
};

export default Notifications;
