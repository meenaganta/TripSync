import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  X,
  ClipboardList,
} from "lucide-react";
import { apiRequest } from "../services/api";
import { connectSocket } from "../services/socket";

const initialForm = {
  title: "",
  description: "",
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  category: "Other",
};

function Itinerary() {
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState("");
  const [activities, setActivities] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchTrips = async () => {
    try {
      const data = await apiRequest("/trips");
      setTrips(data.trips || []);
      if (data.trips?.length) {
        setSelectedTrip(data.trips[0]._id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchActivities = async (tripId) => {
    if (!tripId) {
      setActivities([]);
      return;
    }

    try {
      setError("");
      const data = await apiRequest(
        `/itinerary?tripId=${encodeURIComponent(tripId)}`,
      );
      setActivities(data.activities || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  useEffect(() => {
    if (!selectedTrip) return;

    const socket = connectSocket();
    if (!socket) return;

    const handleTripUpdate = (data) => {
      if (data.tripId === selectedTrip) {
        fetchActivities(selectedTrip);
      }
    };

    socket.on("trip:update", handleTripUpdate);

    return () => {
      socket.off("trip:update", handleTripUpdate);
    };
  }, [selectedTrip]);

  useEffect(() => {
    fetchActivities(selectedTrip);
  }, [selectedTrip]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setError("");
    setShowForm(true);
  };

  const handleEdit = (activity) => {
    setEditingId(activity._id);
    setFormData({
      title: activity.title || "",
      description: activity.description || "",
      date: new Date(activity.date).toISOString().split("T")[0],
      startTime: activity.startTime || "",
      endTime: activity.endTime || "",
      location: activity.location || "",
      category: activity.category || "Other",
    });
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedTrip) {
      setError("Please select a trip.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const payload = {
        ...formData,
        tripId: selectedTrip,
      };

      if (editingId) {
        await apiRequest(`/itinerary/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
      } else {
        await apiRequest("/itinerary", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setFormData(initialForm);
      setEditingId(null);
      setShowForm(false);
      await fetchActivities(selectedTrip);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError("");

    try {
      await apiRequest(`/itinerary/${id}`, {
        method: "DELETE",
      });

      setActivities((previous) =>
        previous.filter((activity) => activity._id !== id),
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const groupedActivities = activities.reduce((groups, activity) => {
    const date = new Date(activity.date).toISOString().split("T")[0];

    if (!groups[date]) groups[date] = [];

    groups[date].push(activity);
    return groups;
  }, {});

  if (loading) {
    return <div className="page-loader">Loading itinerary...</div>;
  }

  return (
    <div className="itinerary-page">
      <div className="itinerary-header">
        <div>
          <span className="itinerary-label">TRAVEL PLANNER</span>
          <h1>My Itinerary</h1>
          <p>Organize your activities and make every travel day count.</p>
        </div>

        <button
          className="itinerary-add-btn"
          onClick={openAddForm}
          disabled={!selectedTrip}
        >
          <Plus size={19} />
          Add Activity
        </button>
      </div>

      {error && <div className="itinerary-error">{error}</div>}

      <div className="itinerary-trip-selector">
        <label>Select Trip</label>
        <select
          value={selectedTrip}
          onChange={(e) => setSelectedTrip(e.target.value)}
        >
          <option value="">Choose a trip</option>
          {trips.map((trip) => (
            <option key={trip._id} value={trip._id}>
              {trip.title} - {trip.destination}
            </option>
          ))}
        </select>
      </div>

      {showForm && (
        <div className="itinerary-form-card">
          <div className="itinerary-form-heading">
            <h2>{editingId ? "Edit Activity" : "Add New Activity"}</h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setFormData(initialForm);
              }}
            >
              <X size={21} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="itinerary-form-grid">
              <div className="form-group">
                <label>Activity Name *</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Example: Visit Eiffel Tower"
                  required
                  maxLength="100"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {[
                    "Sightseeing",
                    "Food",
                    "Transport",
                    "Adventure",
                    "Shopping",
                    "Other",
                  ].map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter location"
                />
              </div>

              <div className="form-group">
                <label>Start Time</label>
                <input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>End Time</label>
                <input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Add some details about this activity..."
                rows="3"
              />
            </div>

            <div className="itinerary-form-actions">
              <button
                type="button"
                className="itinerary-cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormData(initialForm);
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="itinerary-save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Activity"
                    : "Save Activity"}
              </button>
            </div>
          </form>
        </div>
      )}

      {!selectedTrip ? (
        <div className="itinerary-empty">
          <ClipboardList size={45} />
          <h3>No trips available</h3>
          <p>Create a trip first to start planning your itinerary.</p>
        </div>
      ) : activities.length === 0 ? (
        <div className="itinerary-empty">
          <CalendarDays size={45} />
          <h3>No activities planned yet</h3>
          <p>Start adding activities to organize your journey.</p>
          <button onClick={openAddForm}>Plan Your First Activity</button>
        </div>
      ) : (
        <div className="itinerary-timeline">
          {Object.entries(groupedActivities).map(([date, items]) => (
            <section className="itinerary-day" key={date}>
              <div className="itinerary-day-heading">
                <CalendarDays size={20} />
                <h2>
                  {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </h2>
                <span>{items.length} activities</span>
              </div>

              <div className="itinerary-activities">
                {items.map((activity) => (
                  <article className="itinerary-activity" key={activity._id}>
                    <div className="itinerary-activity-time">
                      <Clock size={17} />
                      <span>
                        {activity.startTime || "Time not set"}
                        {activity.endTime ? ` - ${activity.endTime}` : ""}
                      </span>
                    </div>

                    <div className="itinerary-activity-content">
                      <span className="itinerary-category">
                        {activity.category}
                      </span>
                      <h3>{activity.title}</h3>

                      {activity.description && <p>{activity.description}</p>}

                      {activity.location && (
                        <div className="itinerary-location">
                          <MapPin size={16} />
                          {activity.location}
                        </div>
                      )}
                    </div>

                    <div className="itinerary-activity-actions">
                      <button
                        onClick={() => handleEdit(activity)}
                        title="Edit activity"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(activity._id)}
                        title="Delete activity"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default Itinerary;
