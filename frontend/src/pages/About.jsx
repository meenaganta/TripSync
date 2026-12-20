import { Link } from "react-router-dom";
import {
  Compass,
  Users,
  CalendarDays,
  Wallet,
  CheckCircle2,
} from "lucide-react";

function About() {
  return (
    <div className="about-page" id="top">
      <section className="page-hero">
        <span className="eyebrow">ABOUT TRIPSYNC</span>
        <h1>
          Travel planning should be <span>better together.</span>
        </h1>
        <p>
          We believe the best journeys begin with shared ideas, organized plans
          and the people who make every moment special.
        </p>
      </section>

      <section className="about-story" id="about-story">
        <div className="about-story-image">
          <img
            src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=1000"
            alt="Friends enjoying a group trip"
          />
        </div>

        <div className="about-story-content">
          <span className="eyebrow">OUR PURPOSE</span>
          <h2>Less planning chaos. More unforgettable memories.</h2>
          <p>
            Planning a group trip often means switching between messaging apps,
            spreadsheets, expense trackers and multiple notes.
          </p>
          <p>
            TripSync brings these activities together in one collaborative
            workspace so everyone can participate in planning.
          </p>
          <Link to="/explore" className="text-link">
            Explore destinations →
          </Link>
        </div>
      </section>

      <section className="about-features" id="about-features">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WHAT WE OFFER</span>
            <h2>Everything your group needs.</h2>
          </div>
        </div>

        <div className="about-feature-grid">
          <div className="about-feature-card">
            <Users size={28} />
            <h3>Group collaboration</h3>
            <p>Invite friends and plan your journey together.</p>
          </div>

          <div className="about-feature-card">
            <CalendarDays size={28} />
            <h3>Shared itineraries</h3>
            <p>Keep travel dates, destinations and activities organized.</p>
          </div>

          <div className="about-feature-card">
            <Wallet size={28} />
            <h3>Expense tracking</h3>
            <p>Manage group spending and calculate balances.</p>
          </div>

          <div className="about-feature-card">
            <CheckCircle2 size={28} />
            <h3>Packing checklists</h3>
            <p>Prepare together and avoid forgetting essentials.</p>
          </div>
        </div>
      </section>

      <section className="explore-cta">
        <Compass size={35} />
        <h2>Make your next journey a shared experience.</h2>
        <p>Start bringing your travel plans together with TripSync.</p>
        <Link to="/register" className="btn btn-primary">
          Get Started
        </Link>
      </section>
    </div>
  );
}

export default About;
