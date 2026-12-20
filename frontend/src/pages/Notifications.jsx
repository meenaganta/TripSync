import { useEffect, useState } from "react";
import { Bell, CheckCheck, Trash2, UserPlus, CalendarDays, Wallet, ClipboardCheck } from "lucide-react";
import { apiRequest } from "../services/api";
import { connectSocket } from "../services/socket";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      const data = await apiRequest("/notifications");
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  fetchNotifications();

  const socket = connectSocket();

  if (!socket) return;

  const handleNewNotification = () => {
    fetchNotifications();
  };

  socket.on("notification:new", handleNewNotification);

  return () => {
    socket.off("notification:new", handleNewNotification);
  };
}, []);

  const markAsRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, {
        method: "PATCH"
      });
      fetchNotifications();
    } catch (error) {
      setError(error.message);
    }
  };

  const markAllAsRead = async () => {
    try {
      await apiRequest("/notifications/read-all", {
        method: "PATCH"
      });
      fetchNotifications();
    } catch (error) {
      setError(error.message);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await apiRequest(`/notifications/${id}`, {
        method: "DELETE"
      });
      fetchNotifications();
    } catch (error) {
      setError(error.message);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "Invitation":
      case "InvitationAccepted":
      case "InvitationRejected":
        return <UserPlus size={20} />;
      case "Itinerary":
        return <CalendarDays size={20} />;
      case "Expense":
        return <Wallet size={20} />;
      case "Packing":
        return <ClipboardCheck size={20} />;
      default:
        return <Bell size={20} />;
    }
  };

  if (loading) {
    return <div className="page-container">Loading notifications...</div>;
  }

  return (
    <div className="page-container notifications-page">
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated with your travel activities.</p>
        </div>
        {unreadCount > 0 && (
          <button className="secondary-btn" onClick={markAllAsRead}>
            <CheckCheck size={18} />
            Mark all as read
          </button>
        )}
      </div>

      <div className="notification-summary">
        <Bell size={20} />
        <span>{unreadCount} unread notifications</span>
      </div>

      {error && <p className="error-message">{error}</p>}

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell size={40} />
          <h3>No notifications yet</h3>
          <p>You're all caught up. New updates will appear here.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <div
              className={`notification-card ${!notification.isRead ? "unread" : ""}`}
              key={notification._id}
            >
              <div className="notification-icon">
                {getIcon(notification.type)}
              </div>

              <div className="notification-content">
                <p>{notification.message}</p>
                <span>
                  {new Date(notification.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="notification-actions">
                {!notification.isRead && (
                  <button
                    onClick={() => markAsRead(notification._id)}
                    title="Mark as read"
                  >
                    <CheckCheck size={18} />
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(notification._id)}
                  title="Delete notification"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notifications;