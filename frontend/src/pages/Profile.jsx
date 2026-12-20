import { useEffect, useState } from "react";
import { UserCircle, Save, Mail, CalendarDays } from "lucide-react";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    name: "",
    profileImage: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [createdAt, setCreatedAt] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await apiRequest("/users/profile");

        setForm({
          name: data.user.name || "",
          profileImage: data.user.profileImage || ""
        });

        setCreatedAt(data.user.createdAt);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const data = await apiRequest("/users/profile", {
        method: "PUT",
        body: JSON.stringify(form)
      });

      updateUser(data.user);
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-loader">Loading profile...</div>;
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <span className="page-eyebrow">YOUR ACCOUNT</span>
        <h1>My Profile</h1>
        <p>Manage your personal information and account details.</p>
      </div>

      <div className="profile-card">
        <div className="profile-card-heading">
          <div className="profile-avatar">
            {form.profileImage ? (
              <img src={form.profileImage} alt="Profile" />
            ) : (
              <UserCircle size={65} />
            )}
          </div>

          <div>
            <h2>{form.name || user?.name}</h2>
            <p>{user?.email}</p>
          </div>
        </div>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="form-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="profile-form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              minLength="2"
              maxLength="50"
              required
            />
          </div>

          <div className="profile-form-group">
            <label>Email Address</label>
            <div className="profile-readonly-field">
              <Mail size={18} />
              <input type="email" value={user?.email || ""} readOnly />
            </div>
            <small>Email address cannot be changed here.</small>
          </div>

          <div className="profile-form-group">
            <label>Profile Image URL</label>
            <input
              type="url"
              name="profileImage"
              value={form.profileImage}
              onChange={handleChange}
              placeholder="https://example.com/profile.jpg"
            />
          </div>

          <div className="profile-account-info">
            <CalendarDays size={19} />
            <div>
              <span>Member since</span>
              <strong>
                {createdAt
                  ? new Date(createdAt).toLocaleDateString("en-IN")
                  : "Not available"}
              </strong>
            </div>
          </div>

          <button
            className="profile-save-btn"
            type="submit"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Profile;