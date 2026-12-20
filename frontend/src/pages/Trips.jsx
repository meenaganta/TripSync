import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  MapPin,
  CalendarDays,
  Wallet,
  Users,
  Pencil,
  Trash2,
  Plane,
  AlertTriangle,
  X
} from "lucide-react";
import { apiRequest } from "../services/api";

function Trips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTrips = async () => {
    try {
      setError("");
      const data = await apiRequest("/trips");
      setTrips(data.trips);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const handleDelete = async () => {
    if (!selectedTrip || deleting) return;

    try {
      setDeleting(true);
      await apiRequest(`/trips/${selectedTrip._id}`, {
        method: "DELETE"
      });

      setTrips((previous) =>
        previous.filter((trip) => trip._id !== selectedTrip._id)
      );

      setSelectedTrip(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <div className="page-loader">Loading your trips...</div>;
  }

  return (
    <div className="trips-page">
      <div className="trips-page-header">
        <div>
          <span className="section-eyebrow">YOUR JOURNEYS</span>
          <h1>My Trips</h1>
          <p>All your adventures, organized in one place.</p>
        </div>

        <Link to="/create-trip" className="dashboard-create-btn">
          <Plus size={19} /> Create a trip
        </Link>
      </div>

      <div className="trips-summary">
        <div>
          <span>Total trips</span>
          <h2>{trips.length}</h2>
        </div>
        <div>
          <span>Upcoming trips</span>
          <h2>{trips.filter((trip) => trip.status === "Upcoming").length}</h2>
        </div>
        <div>
          <span>Total budget</span>
          <h2>
            ₹{trips.reduce((sum, trip) => sum + Number(trip.budget || 0), 0).toLocaleString("en-IN")}
          </h2>
        </div>
      </div>

      {error && <div className="auth-error">{error}</div>}

      {trips.length === 0 ? (
        <div className="empty-trips">
          <div><Plane size={35} /></div>
          <h2>No trips planned yet</h2>
          <p>Your next adventure starts here. Create your first trip!</p>
          <Link to="/create-trip" className="dashboard-create-btn">
            <Plus size={18} /> Create your first trip
          </Link>
        </div>
      ) : (
        <div className="all-trips-grid">
          {trips.map((trip) => (
            <article className="trip-card" key={trip._id}>
              <div className="trip-image">
                <img
                  src={trip.imageUrl || "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=900"}
                  alt={trip.destination}
                />
                <span className={`trip-status ${trip.status.toLowerCase()}`}>
                  {trip.status}
                </span>
              </div>

              <div className="trip-content">
                <h3>{trip.title}</h3>

                <div className="trip-detail">
                  <MapPin size={16} />
                  <span>{trip.destination}</span>
                </div>

                <div className="trip-detail">
                  <CalendarDays size={16} />
                  <span>
                    {new Date(trip.startDate).toLocaleDateString("en-IN")} – {new Date(trip.endDate).toLocaleDateString("en-IN")}
                  </span>
                </div>

                <div className="trip-detail">
                  <Wallet size={16} />
                  <span>₹{Number(trip.budget).toLocaleString("en-IN")}</span>
                </div>

                <div className="trip-detail">
                  <Users size={16} />
                  <span>1 organizer</span>
                </div>

                {trip.description && (
                  <p className="trip-description">{trip.description}</p>
                )}

                <div className="trip-card-actions">
                  <Link to={`/trips/${trip._id}/edit`}>
                    <Pencil size={16} /> Edit
                  </Link>

                  <button onClick={() => setSelectedTrip(trip)}>
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {selectedTrip && (
        <div
          className="delete-modal-overlay"
          onClick={() => !deleting && setSelectedTrip(null)}
        >
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="delete-modal-close"
              onClick={() => setSelectedTrip(null)}
              disabled={deleting}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="delete-modal-icon">
              <AlertTriangle size={28} />
            </div>

            <h2 id="delete-modal-title">Delete Trip?</h2>

            <p>
              Are you sure you want to delete{" "}
              <strong>{selectedTrip.title}</strong>?
              This action cannot be undone.
            </p>

            <div className="delete-modal-actions">
              <button
                className="delete-cancel-btn"
                onClick={() => setSelectedTrip(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Trash2 size={16} />
                {deleting ? "Deleting..." : "Delete Trip"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Trips;