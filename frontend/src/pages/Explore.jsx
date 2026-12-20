import { Link } from "react-router-dom";
import { MapPin, ArrowUpRight, Compass } from "lucide-react";

const destinations = [
  {
    name: "Bali",
    country: "Indonesia",
    description: "Tropical escapes and beautiful island adventures.",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900"
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    description: "Mountain views, scenic trails and peaceful landscapes.",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900"
  },
  {
    name: "Kyoto",
    country: "Japan",
    description: "Ancient temples, culture and timeless beauty.",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900"
  },
  {
    name: "Santorini",
    country: "Greece",
    description: "White architecture and breathtaking coastal views.",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=900"
  },
  {
    name: "Paris",
    country: "France",
    description: "Romantic streets, art and unforgettable experiences.",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900"
  },
  {
    name: "Maldives",
    country: "Maldives",
    description: "Crystal-clear waters and relaxing island stays.",
    image: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900"
  }
];

function Explore() {
  return (
    <div className="explore-page">
      <section className="page-hero">
        <span className="eyebrow">EXPLORE THE WORLD</span>
        <h1>Find a place worth <span>travelling for.</span></h1>
        <p>
          Discover beautiful destinations and start planning your next
          adventure with your favourite people.
        </p>
      </section>

      <section className="explore-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">TRAVEL INSPIRATION</span>
            <h2>Popular destinations</h2>
          </div>
          <span className="destination-count">
            {destinations.length} destinations
          </span>
        </div>

        <div className="explore-grid">
          {destinations.map((destination) => (
            <article className="explore-card" key={destination.name}>
              <div className="explore-image">
                <img
                  src={destination.image}
                  alt={destination.name}
                  loading="lazy"
                />
                <span className="location-label">
                  <MapPin size={14} /> {destination.country}
                </span>
              </div>

              <div className="explore-card-content">
                <h3>{destination.name}</h3>
                <p>{destination.description}</p>
                <Link to="/register">
                  Plan a trip <ArrowUpRight size={17} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="explore-cta">
        <Compass size={35} />
        <h2>Your next adventure is waiting.</h2>
        <p>
          Bring your friends together and turn your travel ideas into reality.
        </p>
        <Link to="/register" className="btn btn-primary">
          Start planning
        </Link>
      </section>
    </div>
  );
}

export default Explore;