import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { apiRequest } from "../../services/api";
import { connectSocket, disconnectSocket } from "../../services/socket";

function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const data = await apiRequest("/notifications");
      setUnreadCount(data.unreadCount);
    } catch {
      setUnreadCount(0);
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    const socket = connectSocket();

    if (!socket) return;

    const handleNewNotification = () => {
      setUnreadCount((previous) => previous + 1);
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, []);

  const handleLogout = () => {
    disconnectSocket();
    logout();
    navigate("/login");
  };

  return (
    <header className="dashboard-topbar">
      <div className="topbar-left">
        <h2>Welcome back, {user?.name || "Traveler"}!</h2>
      </div>

      <div className="topbar-right">
        <button
          className="topbar-notification"
          onClick={() => navigate("/notifications")}
          title="Notifications"
        >
          <Bell size={21} />
          {unreadCount > 0 && (
            <span className="notification-badge">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <button className="topbar-profile" onClick={() => navigate("/profile")}>
          <UserCircle size={22} />
          <span>{user?.name || "Profile"}</span>
        </button>

        <button className="topbar-logout" onClick={handleLogout} title="Logout">
          <LogOut size={20} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
