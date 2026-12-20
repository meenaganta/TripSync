import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Compass,
  MapPin,
  Users,
  Wallet,
  ClipboardCheck,
  Globe2,
  Plane,
  Sparkles
} from "lucide-react";

const destinations = [
  {
    name: "Bali",
    country: "Indonesia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
    description: "Tropical escapes and island adventures"
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=800",
    description: "Mountain views and unforgettable trails"
  },
  {
    name: "Kyoto",
    country: "Japan",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800",
    description: "Culture, temples and timeless beauty"
  }
];

const features = [
  {
    icon: <CalendarDays />,
    title: "Shared itineraries",
    description: "Build your travel schedule together. Everyone stays updated on the latest plans."
  },
  {
    icon: <Wallet />,
    title: "Easy expense splitting",
    description: "Track group expenses and calculate who owes what without awkward conversations."
  },
  {
    icon: <Users />,
    title: "Travel as a team",
    description: "Invite friends, assign roles and make travel decisions together."
  },
  {
    icon: <ClipboardCheck />,
    title: "Smart packing lists",
    description: "Create shared checklists so nothing important gets left behind."
  }
];

function Home() {
  return (
    <main>
      <section className="hero" id="home">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <span className="hero-label">
            <Sparkles size={15} /> YOUR NEXT ADVENTURE STARTS HERE
          </span>

          <h1>
            Good trips are planned.<br />
            <span>Great trips are shared.</span>
          </h1>

          <p>
            Bring your favorite people together, organize every detail and turn
            travel ideas into unforgettable memories.
          </p>

          <div className="hero-actions">
            <Link to="/register" className="primary-btn">
              Start planning <ArrowRight size={18} />
            </Link>
            <a href="#about" className="secondary-btn">
              Discover TripSync
            </a>
          </div>

          <div className="hero-trust">
            <div>
              <strong>Better trips together</strong>
              <p>One workspace for your whole crew</p>
            </div>
          </div>
        </div>

        <div className="hero-note">
          <MapPin size={17} />
          <div>
            <strong>Somewhere beautiful</strong>
            <span>Your next destination awaits</span>
          </div>
        </div>
      </section>

      <section className="intro-section" id="about">
        <div className="section-heading">
          <span className="eyebrow">TRAVEL WITHOUT THE CHAOS</span>
          <h2>
            Less planning stress.<br />
            <span>More living in the moment.</span>
          </h2>
        </div>
        <p className="intro-text">
          Group travel should be about making memories, not managing endless
          messages and scattered spreadsheets. TripSync brings everything your
          group needs into one shared space.
        </p>
      </section>

      <section className="destinations-section" id="destinations">
        <div className="section-top">
          <div>
            <span className="eyebrow">FIND YOUR NEXT ESCAPE</span>
            <h2>
              Places worth <span>exploring.</span>
            </h2>
          </div>
          <Link to="/explore" className="text-link">
            Explore destinations <ArrowUpRight size={18} />
          </Link>
        </div>

        <div className="destination-grid">
          {destinations.map((destination, index) => (
            <article
              className={`destination-card destination-${index + 1}`}
              key={destination.name}
            >
              <img
                src={destination.image}
                alt={destination.name}
                loading="lazy"
              />
              <div className="destination-gradient"></div>
              <div className="destination-info">
                <span>
                  <MapPin size={14} /> {destination.country}
                </span>
                <h3>{destination.name}</h3>
                <p>{destination.description}</p>
              </div>
              <Link
                to="/register"
                className="destination-arrow"
                aria-label={`Plan a trip to ${destination.name}`}
              >
                <ArrowUpRight />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section">
        <div className="section-heading centered">
          <span className="eyebrow">SIMPLE AS THAT</span>
          <h2>
            Three steps to your<br />
            <span>next great adventure.</span>
          </h2>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <div className="step-icon"><Compass /></div>
            <h3>Create your trip</h3>
            <p>
              Choose your destination, travel dates and start building your
              adventure.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">02</div>
            <div className="step-icon"><Users /></div>
            <h3>Invite your people</h3>
            <p>
              Bring friends and family into your trip so everyone can
              contribute.
            </p>
          </div>

          <div className="step-card">
            <div className="step-number">03</div>
            <div className="step-icon"><Plane /></div>
            <h3>Plan and go</h3>
            <p>
              Organize activities, track expenses and get ready to make
              memories.
            </p>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="features-image">
          <img
            src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=1000"
            alt="Friends enjoying a group trip"
            loading="lazy"
          />
          <div className="image-caption">
            <Globe2 size={20} />
            <div>
              <strong>Adventure is better together</strong>
              <span>Make every journey count</span>
            </div>
          </div>
        </div>

        <div className="features-content">
          <span className="eyebrow">EVERYTHING IN ONE PLACE</span>
          <h2>
            Your group trip,<br />
            <span>beautifully organized.</span>
          </h2>

          <p className="features-description">
            From the first idea to the final destination, keep your entire
            group on the same page.
          </p>

          <div className="feature-list">
            {features.map((feature) => (
              <div className="feature-item" key={feature.title}>
                <div className="feature-icon">{feature.icon}</div>
                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section" id="signup">
        <div className="cta-content">
          <span className="eyebrow">
            YOUR PEOPLE. YOUR PLANS. YOUR ADVENTURE.
          </span>

          <h2>
            Ready to make your<br />
            next trip <span>happen?</span>
          </h2>

          <p>
            Stop saying “we should go someday.” Start planning today.
          </p>

          <Link to="/register" className="cta-btn">
            Let's plan together <ArrowRight size={18} />
          </Link>

          <div className="cta-note">
            <CheckCircle2 size={16} />
            Start planning your next adventure
          </div>
        </div>

        <div className="cta-decoration">
          <Plane size={180} />
        </div>
      </section>
    </main>
  );
}

export default Home;