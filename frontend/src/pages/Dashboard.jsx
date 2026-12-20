import { useEffect, useState } from "react";
import {
  Plus,
  MapPin,
  CalendarDays,
  Users,
  Wallet,
  ArrowUpRight,
  Compass,
  Clock,
  Plane,
  CheckCircle2
} from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const data = await apiRequest("/trips");
        setTrips(data.trips);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingTrips = trips.filter(
    (trip) => new Date(trip.endDate) >= today
  );

  const totalBudget = trips.reduce(
    (sum, trip) => sum + Number(trip.budget || 0),
    0
  );

  const stats = [
    { label: "Total trips", value: trips.length, icon: Compass },
    { label: "Upcoming trips", value: upcomingTrips.length, icon: CalendarDays },
    { label: "Travel companions", value: "1", icon: Users },
    { label: "Total budget", value: `₹${totalBudget.toLocaleString("en-IN")}`, icon: Wallet }
  ];

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="section-eyebrow">YOUR TRAVEL SPACE</span>
          <h1>Welcome back, {user?.name || "Traveler"}! ✈️</h1>
          <p>Your next adventure is waiting. Let's make it happen.</p>
        </div>

        <Link to="/create-trip" className="dashboard-create-btn">
          <Plus size={19} /> Create a trip
        </Link>
      </div>

      <div className="dashboard-stats">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={index}>
              <div className="stat-icon"><Icon size={22} /></div>
              <div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </div>

      <section className="journeys-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">YOUR JOURNEYS</span>
            <h2>Upcoming trips</h2>
          </div>

          <Link to="/trips" className="view-all-link">
            View all <ArrowUpRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="page-loader">Loading your trips...</div>
        ) : error ? (
          <div className="auth-error">{error}</div>
        ) : upcomingTrips.length === 0 ? (
          <div className="empty-trips">
            <div><Plane size={35} /></div>
            <h2>No upcoming trips</h2>
            <p>Create your first trip and start planning your next adventure.</p>
            <Link to="/create-trip" className="dashboard-create-btn">
              <Plus size={18} /> Create a trip
            </Link>
          </div>
        ) : (
          <div className="trip-grid">
            {upcomingTrips.slice(0, 4).map((trip) => (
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
                    <span>{new Date(trip.startDate).toLocaleDateString("en-IN")} – {new Date(trip.endDate).toLocaleDateString("en-IN")}</span>
                  </div>

                  <div className="trip-detail">
                    <Wallet size={16} />
                    <span>₹{Number(trip.budget).toLocaleString("en-IN")}</span>
                  </div>

                  <Link to="/trips" className="trip-view-link">
                    View trip <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="dashboard-bottom">
        <div className="quick-actions-card">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">GET THINGS DONE</span>
              <h2>Quick actions</h2>
            </div>
          </div>

          <div className="quick-actions-grid">
            <Link to="/create-trip" className="quick-action">
              <span><Plus size={21} /></span>
              <div><h3>Create new trip</h3><p>Start planning your journey</p></div>
              <ArrowUpRight size={17} />
            </Link>

            <Link to="/trips" className="quick-action">
              <span><Plane size={21} /></span>
              <div><h3>Explore my trips</h3><p>Manage your journeys</p></div>
              <ArrowUpRight size={17} />
            </Link>

            <Link to="/expenses" className="quick-action">
              <span><Wallet size={21} /></span>
              <div><h3>Manage expenses</h3><p>Track your travel budget</p></div>
              <ArrowUpRight size={17} />
            </Link>

            <Link to="/packing" className="quick-action">
              <span><CheckCircle2 size={21} /></span>
              <div><h3>Packing checklist</h3><p>Prepare for your next trip</p></div>
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>

        <div className="travel-tip-card">
          <div className="tip-icon"><Clock size={23} /></div>
          <span className="section-eyebrow">TRAVEL TIP</span>
          <h2>Good trips start with good planning.</h2>
          <p>Invite your friends early, agree on a budget and keep your itinerary updated.</p>
          <div className="tip-decoration">✈</div>
        </div>
      </section>

      <section className="dashboard-cta">
        <div>
          <span>READY FOR MORE?</span>
          <h2>Every journey starts with a plan.</h2>
          <p>Bring your friends together and create memories worth sharing.</p>
        </div>

        <Link to="/create-trip">
          Plan your next trip <ArrowUpRight size={18} />
        </Link>
      </section>
    </div>
  );
}

export default Dashboard;