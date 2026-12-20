import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  Compass,
  LayoutDashboard,
  Map,
  PlusCircle,
  Wallet,
  ClipboardCheck,
  Settings,
  LogOut,
  UserCircle,
  CalendarDays,
  UserPlus,
  Bell,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navigation = [
    {
      title: "WORKSPACE",
      items: [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "My Trips", path: "/trips", icon: Map },
        { name: "Create Trip", path: "/create-trip", icon: PlusCircle },
      ],
    },
    {
      title: "TRAVEL TOOLS",
      items: [
        { name: "Expenses", path: "/expenses", icon: Wallet },
        { name: "Packing List", path: "/packing", icon: ClipboardCheck },
        { name: "Itinerary", path: "/itinerary", icon: CalendarDays },
        { name: "Invitations", path: "/invitations", icon: UserPlus },
        { name: "Notifications", path: "/notifications", icon: Bell },
      ],
    },
  ];

  return (
    <aside className="sidebar">
      <Link to="/dashboard" className="sidebar-logo">
        <span className="sidebar-logo-icon">
          <Compass size={25} />
        </span>
        <span>
          Trip<span className="logo-highlight">Sync</span>
        </span>
      </Link>

      <div className="sidebar-user">
        <div className="sidebar-avatar">
          {user?.name?.charAt(0).toUpperCase() || "T"}
        </div>
        <div className="sidebar-user-info">
          <h4>{user?.name || "Traveler"}</h4>
          <p>{user?.email || "Welcome to TripSync"}</p>
        </div>
      </div>

      <nav className="sidebar-navigation">
        {navigation.map((section) => (
          <div className="sidebar-section" key={section.title}>
            <p className="sidebar-section-title">{section.title}</p>
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/trips"}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/profile" className="sidebar-link">
          <UserCircle size={19} />
          <span>My Profile</span>
        </NavLink>

        <NavLink to="/settings" className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </NavLink>

        <button className="sidebar-logout" onClick={handleLogout}>
          <LogOut size={19} />
          <span>Log out</span>
        </button>

        <div className="sidebar-footer">
          <p>© 2026 TripSync</p>
          <span>Plan Together. Travel Better.</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
