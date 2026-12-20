import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LockKeyhole,
  ShieldCheck,
  Trash2,
  LogOut
} from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Settings() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [deletePassword, setDeletePassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = (e) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value
    });
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const data = await apiRequest("/users/change-password", {
        method: "PATCH",
        body: JSON.stringify(passwordForm)
      });

      setMessage(data.message);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });

      logout();
      navigate("/login");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();

    const confirmed = window.confirm(
      "Are you sure? Your account, trips, expenses and packing items will be permanently deleted."
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setSaving(true);

    try {
      await apiRequest("/users/account", {
        method: "DELETE",
        body: JSON.stringify({ password: deletePassword })
      });

      logout();
      navigate("/register");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <span className="page-eyebrow">ACCOUNT PREFERENCES</span>
        <h1>Settings</h1>
        <p>Manage your security and account preferences.</p>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="form-error">{error}</div>}

      <section className="settings-card">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <LockKeyhole size={22} />
          </div>
          <div>
            <h2>Change Password</h2>
            <p>Update your password to keep your account secure.</p>
          </div>
        </div>

        <form onSubmit={changePassword}>
          <div className="settings-form-group">
            <label>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={passwordForm.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
              required
            />
          </div>

          <div className="settings-form-group">
            <label>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwordForm.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password"
              minLength="6"
              required
            />
          </div>

          <div className="settings-form-group">
            <label>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordForm.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
              minLength="6"
              required
            />
          </div>

          <button
            type="submit"
            className="settings-primary-btn"
            disabled={saving}
          >
            <ShieldCheck size={18} />
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </section>

      <section className="settings-card">
        <div className="settings-section-heading">
          <div className="settings-icon">
            <LogOut size={22} />
          </div>
          <div>
            <h2>Logout</h2>
            <p>Sign out of your TripSync account on this device.</p>
          </div>
        </div>

        <button
          className="settings-secondary-btn"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>
      </section>

      <section className="settings-card danger-card">
        <div className="settings-section-heading">
          <div className="settings-danger-icon">
            <Trash2 size={22} />
          </div>
          <div>
            <h2>Delete Account</h2>
            <p>
              Permanently delete your account and associated trips,
              expenses and packing items.
            </p>
          </div>
        </div>

        <form onSubmit={handleDeleteAccount}>
          <div className="settings-form-group">
            <label>Enter your password to confirm</label>
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            className="settings-danger-btn"
            disabled={saving}
          >
            <Trash2 size={18} />
            {saving ? "Processing..." : "Delete My Account"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default Settings;