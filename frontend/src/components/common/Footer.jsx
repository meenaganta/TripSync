import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link to="/" className="logo footer-logo">
            <span className="logo-icon">
              <Compass size={25} />
            </span>
            <span>
              Trip<span className="logo-highlight">Sync</span>
            </span>
          </Link>
          <p>
            Great journeys begin with great plans. Bring your people together
            and make every trip memorable.
          </p>
        </div>

        <div className="footer-column">
          <h4>Explore</h4>
          <Link to="/explore">Destinations</Link>
          <Link to="/about#about-features">Features</Link>
          <Link to="/about#about-story">Our Purpose</Link>
        </div>

        <div className="footer-column">
          <h4>Company</h4>
          <Link to="/about#top">About us</Link>
        </div>

        <div className="footer-column">
          <h4>Get Started</h4>
          <Link to="/register">Create an account</Link>
          <Link to="/login">Log in</Link>
          <Link to="/create-trip">Plan a trip</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© 2026 TripSync. All rights reserved.</p>
        <p>Plan Together. Travel Better.</p>
      </div>
    </footer>
  );
}

export default Footer;