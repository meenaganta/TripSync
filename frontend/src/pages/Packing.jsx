import { useEffect, useState } from "react";
import { Plus, Trash2, CheckCircle2, Luggage, PackageCheck } from "lucide-react";
import { apiRequest } from "../services/api";
import { connectSocket } from "../services/socket";

const categories = [
  "Clothing",
  "Documents",
  "Electronics",
  "Toiletries",
  "Accessories",
  "Other"
];

function Packing() {
  const [items, setItems] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    tripId: "",
    name: "",
    category: "Clothing"
  });

  const loadData = async () => {
    try {
      const [itemData, tripData] = await Promise.all([
        apiRequest("/packing"),
        apiRequest("/trips")
      ]);

      setItems(itemData.items || []);
      setTrips(tripData.trips || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  loadData();

  const socket = connectSocket();
  if (!socket) return;

  const handleTripUpdate = () => {
    loadData();
  };

  socket.on("trip:update", handleTripUpdate);

  return () => {
    socket.off("trip:update", handleTripUpdate);
  };
}, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await apiRequest("/packing", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setForm({
        tripId: "",
        name: "",
        category: "Clothing"
      });

      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const togglePacked = async (item) => {
    try {
      const data = await apiRequest(`/packing/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isPacked: !item.isPacked })
      });

      setItems((previous) =>
        previous.map((current) =>
          current._id === item._id ? data.item : current
        )
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteItem = async (id) => {
  setError("");

  try {
    await apiRequest(`/packing/${id}`, {
      method: "DELETE"
    });

    setItems((previous) =>
      previous.filter((item) => item._id !== id)
    );
  } catch (err) {
    setError(err.message);
  }
};

  const packedCount = items.filter((item) => item.isPacked).length;
  const pendingCount = items.length - packedCount;
  const progress = items.length
    ? Math.round((packedCount / items.length) * 100)
    : 0;

  const groupedItems = categories.map((category) => ({
    category,
    items: items.filter((item) => item.category === category)
  })).filter((group) => group.items.length > 0);

  if (loading) {
    return <div className="page-loader">Loading packing list...</div>;
  }

  return (
    <div className="packing-page">
      <div className="packing-header">
        <div>
          <span className="page-eyebrow">TRAVEL ESSENTIALS</span>
          <h1>Packing List</h1>
          <p>Prepare everything you need for your next adventure.</p>
        </div>

        <button
          className="packing-add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={18} />
          Add Item
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="packing-overview">
        <div className="packing-overview-card">
          <div className="packing-overview-icon">
            <Luggage size={23} />
          </div>
          <div>
            <p>Total Items</p>
            <h2>{items.length}</h2>
          </div>
        </div>

        <div className="packing-overview-card">
          <div className="packing-overview-icon">
            <PackageCheck size={23} />
          </div>
          <div>
            <p>Packed</p>
            <h2>{packedCount}</h2>
          </div>
        </div>

        <div className="packing-overview-card">
          <div className="packing-overview-icon">
            <CheckCircle2 size={23} />
          </div>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>
      </div>

      <section className="packing-progress-card">
        <div className="packing-progress-heading">
          <div>
            <h2>Packing Progress</h2>
            <p>You're making progress. Keep going!</p>
          </div>
          <strong>{progress}%</strong>
        </div>

        <div className="packing-progress-track">
          <div
            className="packing-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="packing-progress-caption">
          {packedCount} of {items.length} items packed
        </p>
      </section>

      {showForm && (
        <form className="packing-form" onSubmit={handleSubmit}>
          <h3>Add packing item</h3>

          <div className="form-row">
            <div className="form-group">
              <label>Item name</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Passport, T-shirts"
                required
              />
            </div>

            <div className="form-group">
              <label>Select trip</label>
              <select
                name="tripId"
                value={form.tripId}
                onChange={handleChange}
                required
              >
                <option value="">Choose a trip</option>
                {trips.map((trip) => (
                  <option key={trip._id} value={trip._id}>
                    {trip.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="packing-form-actions">
            <button
              type="button"
              className="packing-cancel-btn"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="packing-add-btn">
              Save Item
            </button>
          </div>
        </form>
      )}

      <section className="packing-list-section">
        <div className="packing-list-heading">
          <h2>Your Packing Items</h2>
          <span>{items.length} items</span>
        </div>

        {items.length === 0 ? (
          <div className="packing-empty">
            <Luggage size={42} />
            <h3>Your packing list is empty</h3>
            <p>Add items to make sure you don't forget anything.</p>
            <button
              className="packing-add-btn"
              onClick={() => setShowForm(true)}
            >
              <Plus size={17} />
              Add First Item
            </button>
          </div>
        ) : (
          <div className="packing-groups">
            {groupedItems.map((group) => (
              <div className="packing-category-group" key={group.category}>
                <h3>{group.category}</h3>

                {group.items.map((item) => (
                  <div
                    className={`packing-item ${item.isPacked ? "packed" : ""}`}
                    key={item._id}
                  >
                    <label className="packing-item-label">
                      <input
                        type="checkbox"
                        checked={item.isPacked}
                        onChange={() => togglePacked(item)}
                      />
                      <span className="packing-checkbox" />
                      <span className="packing-item-name">{item.name}</span>
                    </label>

                    <button
                      className="packing-delete-btn"
                      onClick={() => deleteItem(item._id)}
                      title="Delete item"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Packing;