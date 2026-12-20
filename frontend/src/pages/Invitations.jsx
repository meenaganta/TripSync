import { useEffect, useState } from "react";
import {
  Send,
  Mail,
  Check,
  X,
  Clock,
  UserPlus,
  MapPin,
  Trash2,
  Inbox
} from "lucide-react";
import { apiRequest } from "../services/api";

function Invitations() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [email, setEmail] = useState("");
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");

    try {
      const [tripData, receivedData, sentData] = await Promise.all([
        apiRequest("/trips"),
        apiRequest("/invitations/received"),
        apiRequest("/invitations/sent")
      ]);

      setTrips(tripData.trips || []);
      setReceived(receivedData.invitations || []);
      setSent(sentData.invitations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!selectedTrip || !email.trim()) {
      setError("Please select a trip and enter an email address.");
      return;
    }

    setSending(true);

    try {
      const data = await apiRequest("/invitations", {
        method: "POST",
        body: JSON.stringify({
          tripId: selectedTrip,
          email: email.trim()
        })
      });

      setSuccess(data.message);
      setEmail("");
      await fetchData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const handleResponse = async (id, action) => {
    setError("");
    setSuccess("");

    try {
      const data = await apiRequest(`/invitations/${id}/respond`, {
        method: "PATCH",
        body: JSON.stringify({ action })
      });

      setSuccess(data.message);
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancel = async (id) => {
    setError("");
    setSuccess("");

    try {
      const data = await apiRequest(`/invitations/${id}`, {
        method: "DELETE"
      });

      setSuccess(data.message);
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemoveMember = async (id) => {
    setError("");
    setSuccess("");

    try {
      const data = await apiRequest(`/invitations/${id}/member`, {
        method: "DELETE"
      });

      setSuccess(data.message);
      await fetchData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteRejected = async (id) => {
  setError("");
  setSuccess("");

  try {
    const data = await apiRequest(`/invitations/${id}/rejected`, {
      method: "DELETE"
    });

    setSuccess(data.message);
    await fetchData();
  } catch (err) {
    setError(err.message);
  }
};

  if (loading) {
    return <div className="page-loader">Loading invitations...</div>;
  }

  return (
    <div className="invitations-page">
      <div className="invitations-header">
        <div>
          <span className="invitations-label">TRAVEL TOGETHER</span>
          <h1>Trip Invitations</h1>
          <p>
            Bring your travel companions together and plan amazing journeys.
          </p>
        </div>

        <div className="invitations-header-icon">
          <UserPlus size={30} />
        </div>
      </div>

      {error && <div className="invitation-alert error">{error}</div>}
      {success && <div className="invitation-alert success">{success}</div>}

      <section className="invite-form-card">
        <div className="invite-form-heading">
          <div className="invite-icon">
            <Send size={21} />
          </div>

          <div>
            <h2>Invite a Friend</h2>
            <p>Send an invitation to join one of your trips.</p>
          </div>
        </div>

        <form onSubmit={handleSend}>
          <div className="invite-form-grid">
            <div className="form-group">
              <label>Select Trip</label>
              <select
                value={selectedTrip}
                onChange={(e) => setSelectedTrip(e.target.value)}
                required
              >
                <option value="">Choose a trip</option>
                {trips.map((trip) => (
                  <option key={trip._id} value={trip._id}>
                    {trip.title} - {trip.destination}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Friend's Email</label>
              <input
                type="email"
                placeholder="friend@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="send-invitation-btn"
            disabled={sending || !trips.length}
          >
            <Send size={17} />
            {sending ? "Sending..." : "Send Invitation"}
          </button>
        </form>
      </section>

      <section className="invitation-section">
        <div className="invitation-section-heading">
          <div>
            <h2>Received Invitations</h2>
            <p>Trips your friends have invited you to join.</p>
          </div>

          <span className="invitation-count">{received.length}</span>
        </div>

        {received.length === 0 ? (
          <div className="invitation-empty">
            <Inbox size={35} />
            <h3>No received invitations</h3>
            <p>When someone invites you, it will appear here.</p>
          </div>
        ) : (
          <div className="invitation-list">
            {received.map((invitation) => (
              <article className="invitation-card" key={invitation._id}>
                <div className="invitation-card-icon">
                  <Mail size={22} />
                </div>

                <div className="invitation-card-info">
                  <h3>{invitation.trip?.title || "Trip invitation"}</h3>
                  <p>
                    Invited by {invitation.invitedBy?.name || "A traveler"}
                  </p>

                  <div className="invitation-destination">
                    <MapPin size={15} />
                    {invitation.trip?.destination || "Destination unavailable"}
                  </div>
                </div>

                <div className="invitation-card-actions">
                  <button
                    className="accept-invitation"
                    onClick={() =>
                      handleResponse(invitation._id, "Accepted")
                    }
                  >
                    <Check size={16} />
                    Accept
                  </button>

                  <button
                    className="reject-invitation"
                    onClick={() =>
                      handleResponse(invitation._id, "Rejected")
                    }
                  >
                    <X size={16} />
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="invitation-section">
        <div className="invitation-section-heading">
          <div>
            <h2>Sent Invitations</h2>
            <p>Track invitations you have sent to your friends.</p>
          </div>

          <span className="invitation-count">{sent.length}</span>
        </div>

        {sent.length === 0 ? (
          <div className="invitation-empty">
            <Send size={35} />
            <h3>No invitations sent</h3>
            <p>Invite your friends to start planning together.</p>
          </div>
        ) : (
          <div className="invitation-list">
            {sent.map((invitation) => (
              <article className="invitation-card" key={invitation._id}>
                <div className="invitation-card-icon">
                  <Mail size={22} />
                </div>

                <div className="invitation-card-info">
                  <h3>{invitation.invitedEmail}</h3>
                  <p>{invitation.trip?.title || "Trip unavailable"}</p>

                  <div className="invitation-status">
                    <Clock size={14} />
                    {invitation.status}
                  </div>
                </div>

                {invitation.status === "Pending" && (
                  <button
                    className="cancel-invitation"
                    onClick={() => handleCancel(invitation._id)}
                  >
                    <Trash2 size={16} />
                    Cancel
                  </button>
                )}

                {invitation.status === "Accepted" && (
                  <button
                    className="cancel-invitation"
                    onClick={() => handleRemoveMember(invitation._id)}
                  >
                    <Trash2 size={16} />
                    Remove Member
                  </button>
                )}

                {invitation.status === "Rejected" && (
                  <button
                    className="cancel-invitation"
                    onClick={() => handleDeleteRejected(invitation._id)}
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Invitations;