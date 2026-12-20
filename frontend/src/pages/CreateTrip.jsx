import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, CalendarDays, MapPin, Wallet } from "lucide-react";
import { apiRequest } from "../services/api";

function CreateTrip() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    destination: "",
    startDate: "",
    endDate: "",
    budget: "",
    description: "",
    imageUrl: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.endDate < formData.startDate) {
      setError("End date cannot be before start date");
      return;
    }

    setLoading(true);

    try {
      await apiRequest("/trips", {
        method: "POST",
        body: JSON.stringify({
          ...formData,
          budget: Number(formData.budget),
        }),
      });

      navigate("/trips");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="trip-form-page">
      <Link to="/dashboard" className="back-link">
        <ArrowLeft size={18} /> Back to dashboard
      </Link>

      <div className="trip-form-header">
        <span className="section-eyebrow">YOUR NEXT ADVENTURE</span>
        <h1>Create a new trip</h1>
        <p>Start planning your journey and bring your travel ideas to life.</p>
      </div>

      <form className="trip-form-card" onSubmit={handleSubmit}>
        {error && <div className="auth-error">{error}</div>}

        <div className="form-section-heading">
          <MapPin size={21} />
          <h2>Trip information</h2>
        </div>

        <div className="form-group">
          <label>Trip name *</label>
          <input
            name="title"
            placeholder="Example: Bali Adventure"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Destination *</label>
          <input
            name="destination"
            placeholder="Where are you going?"
            value={formData.destination}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>
              <CalendarDays size={16} /> Start date *
            </label>
            <input
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>
              <CalendarDays size={16} /> End date *
            </label>
            <input
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              min={formData.startDate || undefined}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>
            <Wallet size={16} /> Estimated budget (₹) *
          </label>
          <input
            type="number"
            name="budget"
            placeholder="Example: 25000"
            min="0"
            value={formData.budget}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Destination image URL</label>
          <input
            type="url"
            name="imageUrl"
            placeholder="https://example.com/image.jpg"
            value={formData.imageUrl}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Trip description</label>
          <textarea
            name="description"
            rows="4"
            placeholder="Tell us about your travel plans..."
            value={formData.description}
            onChange={handleChange}
          />
        </div>

        <div className="trip-form-actions">
          <Link to="/trips" className="cancel-btn">
            Cancel
          </Link>

          <button type="submit" disabled={loading}>
            {loading ? "Creating trip..." : "Create trip"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateTrip;
