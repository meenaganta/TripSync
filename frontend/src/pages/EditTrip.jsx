import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { apiRequest } from "../services/api";

function EditTrip() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    destination: "",
    startDate: "",
    endDate: "",
    budget: "",
    description: "",
    imageUrl: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadTrip = async () => {
      try {
        const data = await apiRequest(`/trips/${id}`);
        const trip = data.trip;

        setFormData({
          title: trip.title,
          destination: trip.destination,
          startDate: new Date(trip.startDate).toISOString().slice(0, 10),
          endDate: new Date(trip.endDate).toISOString().slice(0, 10),
          budget: trip.budget,
          description: trip.description || "",
          imageUrl: trip.imageUrl || ""
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadTrip();
  }, [id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.endDate < formData.startDate) {
      setError("End date cannot be before start date");
      return;
    }

    setSaving(true);

    try {
      await apiRequest(`/trips/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...formData,
          budget: Number(formData.budget)
        })
      });

      navigate("/trips");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-loader">Loading trip...</div>;
  }

  return (
    <div className="trip-form-page">
      <Link to="/trips" className="back-link">
        <ArrowLeft size={18} /> Back to my trips
      </Link>

      <div className="trip-form-header">
        <span className="section-eyebrow">UPDATE YOUR JOURNEY</span>
        <h1>Edit trip</h1>
        <p>Update your travel information whenever your plans change.</p>
      </div>

      <form className="trip-form-card" onSubmit={handleSubmit}>
        {error && <div className="auth-error">{error}</div>}

        <div className="form-group">
          <label>Trip name *</label>
          <input name="title" value={formData.title} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Destination *</label>
          <input name="destination" value={formData.destination} onChange={handleChange} required />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label><CalendarDays size={16} /> Start date *</label>
            <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label><CalendarDays size={16} /> End date *</label>
            <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} min={formData.startDate || undefined} required />
          </div>
        </div>

        <div className="form-group">
          <label>Estimated budget (₹) *</label>
          <input type="number" name="budget" min="0" value={formData.budget} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Destination image URL</label>
          <input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea name="description" rows="4" value={formData.description} onChange={handleChange} />
        </div>

        <div className="trip-form-actions">
          <Link to="/trips" className="cancel-btn">Cancel</Link>
          <button type="submit" disabled={saving}>
            {saving ? "Saving changes..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditTrip;