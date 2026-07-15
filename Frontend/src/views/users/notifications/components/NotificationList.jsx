import React, { Fragment } from "react";
import { Card, Button, Badge } from "shards-react";
import "@/assets/styles/Notifications.css";

const NotificationList = ({ notifications, handleDelete, handleMarkRead }) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 20;

  const totalPages = Math.ceil(notifications.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentNotifications = notifications.slice(startIndex, startIndex + itemsPerPage);

  return (
    <Fragment>
      {/* Desktop Table Layout */}
      <div className="table-responsive d-none d-lg-block">
        <table className="table mb-0 table-hover notif-table">
          <thead className="bg-light">
            <tr>
              <th scope="col" className="border-0 notif-th">ID</th>
              <th scope="col" className="border-0 notif-th">Description</th>
              <th scope="col" className="border-0 notif-th">Date</th>
              <th scope="col" className="border-0 text-right notif-th-action">Action</th>
            </tr>
          </thead>
          <tbody>
            {currentNotifications.map((notif) => (
              <tr key={notif.id}>
                <td className="notif-td">{notif.id}</td>
                <td className="notif-td-desc">
                  {notif.description}
                </td>
                <td className="notif-td-date">
                  <div className="notif-date">{notif.date}</div>
                  <div className="notif-time">{notif.time}</div>
                </td>
                <td className="text-right notif-td-action">
                  {notif.isRead ? (
                    <Button
                      theme="success"
                      disabled
                      className="d-inline-flex align-items-center justify-content-center shadow-sm mr-2 notif-read-btn"
                      style={{ opacity: 0.8, cursor: 'default' }}
                    >
                      <i className="material-icons mr-1 notif-delete-icon">done_all</i> Read
                    </Button>
                  ) : (
                    <Button
                      theme="success"
                      className="d-inline-flex align-items-center justify-content-center shadow-sm mr-2 notif-read-btn"
                      onClick={() => handleMarkRead && handleMarkRead(notif.id)}
                    >
                      <i className="material-icons mr-1 notif-delete-icon">done</i> Read
                    </Button>
                  )}
                  <Button 
                    theme="danger" 
                    className="d-inline-flex align-items-center justify-content-center shadow-sm notif-delete-btn"
                    onClick={() => handleDelete(notif.id)}
                  >
                    <i className="material-icons mr-1 notif-delete-icon">delete</i> Delete
                  </Button>
                </td>
              </tr>
            ))}
            {notifications.length === 0 && (
              <tr>
                <td colSpan="4" className="text-center py-4 text-muted">
                  No notifications found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="d-lg-none p-3 bg-light">
        {currentNotifications.map((notif) => (
          <Card key={notif.id} className="mb-3 p-3 shadow-sm border-0 notif-card-mobile">
            <div className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
              <h6 className="m-0 font-weight-bold notif-card-id">ID: {notif.id}</h6>
              <div className="text-right">
                <span className="d-block small font-weight-bold notif-date">{notif.date}</span>
                <span className="d-block small notif-time">{notif.time}</span>
              </div>
            </div>
            <div className="mb-3 mt-2 notif-card-desc">
              {notif.description}
            </div>
            <div className="text-right mt-1 d-flex">
              {notif.isRead ? (
                <Button
                  theme="success"
                  disabled
                  className="d-inline-flex align-items-center justify-content-center shadow-sm w-100 mr-2 notif-read-btn-mobile"
                  style={{ opacity: 0.8, cursor: 'default' }}
                >
                  <i className="material-icons mr-1 notif-delete-icon">done_all</i> Read
                </Button>
              ) : (
                <Button
                  theme="success"
                  className="d-inline-flex align-items-center justify-content-center shadow-sm w-100 mr-2 notif-read-btn-mobile"
                  onClick={() => handleMarkRead && handleMarkRead(notif.id)}
                >
                  <i className="material-icons mr-1 notif-delete-icon">done</i> Read
                </Button>
              )}
              <Button 
                theme="danger" 
                className="d-inline-flex align-items-center justify-content-center shadow-sm w-100 notif-delete-btn-mobile"
                onClick={() => handleDelete(notif.id)}
              >
                <i className="material-icons mr-1 notif-delete-icon">delete</i> Delete
              </Button>
            </div>
          </Card>
        ))}
        {notifications.length === 0 && (
          <p className="text-center py-4 mb-0 text-muted">No notifications found.</p>
        )}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="d-flex justify-content-between align-items-center px-4 pt-3 pb-3 bg-white border-top">
          <span className="text-muted small">
            Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, notifications.length)} of {notifications.length} notifications
          </span>
          <nav aria-label="Table pagination">
            <ul className="pagination mb-0">
              <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                <Button theme="white" size="sm" outline className="page-link px-2 py-1" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                  <i className="material-icons">chevron_left</i>
                </Button>
              </li>
              {[...Array(totalPages)].map((_, i) => (
                <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                  <Button 
                    theme={currentPage === i + 1 ? "primary" : "white"} 
                    size="sm"
                    className="page-link px-3 py-1" 
                    onClick={() => setCurrentPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                </li>
              ))}
              <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                <Button theme="white" size="sm" outline className="page-link px-2 py-1" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>
                  <i className="material-icons">chevron_right</i>
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </Fragment>
  );
};

export default NotificationList;
