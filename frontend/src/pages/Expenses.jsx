import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Wallet,
  Receipt,
  TrendingDown,
  Pencil
} from "lucide-react";
import { apiRequest } from "../services/api";
import { connectSocket } from "../services/socket";

const initialForm = {
  tripId: "",
  title: "",
  amount: "",
  category: "Food",
  date: new Date().toISOString().split("T")[0]
};

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState(initialForm);

  const loadData = async () => {
    try {
      const [expenseData, tripData] = await Promise.all([
        apiRequest("/expenses"),
        apiRequest("/trips")
      ]);

      setExpenses(expenseData.expenses || []);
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

    const handleTripUpdate = () => loadData();

    socket.on("trip:update", handleTripUpdate);

    return () => {
      socket.off("trip:update", handleTripUpdate);
    };
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleEdit = (expense) => {
    setEditingId(expense._id);
    setForm({
      tripId: expense.trip?._id || expense.trip || "",
      title: expense.title || "",
      amount: expense.amount ?? "",
      category: expense.category || "Food",
      date: new Date(expense.date).toISOString().split("T")[0]
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...form,
        amount: Number(form.amount)
      };

      if (editingId) {
        await apiRequest(`/expenses/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });

        setSuccess("Expense updated successfully.");
      } else {
        await apiRequest("/expenses", {
          method: "POST",
          body: JSON.stringify(payload)
        });

        setSuccess("Expense added successfully.");
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    setError("");
    setSuccess("");

    try {
      await apiRequest(`/expenses/${id}`, {
        method: "DELETE"
      });

      setExpenses((previous) =>
        previous.filter((expense) => expense._id !== id)
      );

      setSuccess("Expense deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  const total = expenses.reduce(
    (sum, expense) => sum + Number(expense.amount || 0),
    0
  );

  if (loading) {
    return <div className="page-loader">Loading expenses...</div>;
  }

  return (
    <div className="expenses-page">
      <div className="expenses-header">
        <div>
          <span className="page-eyebrow">TRAVEL FINANCES</span>
          <h1>Expenses</h1>
          <p>Keep track of your travel spending in one place.</p>
        </div>

        <button className="expense-add-btn" onClick={openAddForm}>
          <Plus size={18} />
          Add Expense
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}
      {success && <div className="form-success">{success}</div>}

      <div className="expense-summary">
        <div className="expense-stat-card">
          <span className="expense-stat-icon"><Wallet /></span>
          <div>
            <p>Total Expenses</p>
            <h2>₹{total.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="expense-stat-card">
          <span className="expense-stat-icon"><Receipt /></span>
          <div>
            <p>Transactions</p>
            <h2>{expenses.length}</h2>
          </div>
        </div>

        <div className="expense-stat-card">
          <span className="expense-stat-icon"><TrendingDown /></span>
          <div>
            <p>Average Expense</p>
            <h2>
              ₹{expenses.length
                ? Math.round(total / expenses.length).toLocaleString("en-IN")
                : 0}
            </h2>
          </div>
        </div>
      </div>

      {showForm && (
        <form className="expense-form" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit Expense" : "Add a new expense"}</h3>

          <div className="form-row">
            <div className="form-group">
              <label>Expense title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Hotel booking"
                required
              />
            </div>

            <div className="form-group">
              <label>Amount (₹)</label>
              <input
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={handleChange}
                placeholder="Enter amount"
                required
              />
            </div>
          </div>

          <div className="form-row">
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

            <div className="form-group">
              <label>Category</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                {["Food", "Transport", "Accommodation", "Activities", "Shopping", "Other"].map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Date</label>
            <input
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="expense-form-actions">
            <button
              type="button"
              className="expense-cancel-btn"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setForm(initialForm);
              }}
            >
              Cancel
            </button>

            <button type="submit" className="expense-add-btn">
              {editingId ? "Update Expense" : "Save Expense"}
            </button>
          </div>
        </form>
      )}

      <div className="expenses-list-section">
        <div className="expenses-list-heading">
          <div>
            <h2>Recent Transactions</h2>
            <p>Your recorded travel expenses</p>
          </div>
        </div>

        {expenses.length === 0 ? (
          <div className="expenses-empty">
            <Wallet size={38} />
            <h3>No expenses yet</h3>
            <p>Add your first travel expense to start tracking your budget.</p>
            <button className="expense-add-btn" onClick={openAddForm}>
              <Plus size={17} /> Add Expense
            </button>
          </div>
        ) : (
          <div className="expenses-table-wrapper">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>Expense</th>
                  <th>Trip</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {expenses.map((expense) => (
                  <tr key={expense._id}>
                    <td className="expense-title-cell">{expense.title}</td>
                    <td>{expense.trip?.title || "Trip"}</td>
                    <td>
                      <span className="expense-category">
                        {expense.category}
                      </span>
                    </td>
                    <td>
                      {new Date(expense.date).toLocaleDateString("en-IN")}
                    </td>
                    <td className="expense-amount">
                      ₹{Number(expense.amount).toLocaleString("en-IN")}
                    </td>
                    <td>
                      <button
                        className="expense-delete-btn"
                        onClick={() => handleEdit(expense)}
                        title="Edit expense"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        className="expense-delete-btn"
                        onClick={() => handleDelete(expense._id)}
                        title="Delete expense"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Expenses;