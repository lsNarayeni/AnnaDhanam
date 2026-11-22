
import "./App.css";
import Donation from "./components/Donation";
import DonationTracker from "./components/DonationTracker";

import heroImage from "./assets/maha-deepam-hero.png";
import annadhanamImage from "./assets/annadhanam-service-illustration.png";

function App() {
  const scrollToDonation = () => {
    document.getElementById("donation-section")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  return (
    <div className="app-container">

      {/* Navigation */}
      <header className="site-header">
        <a href="#home" className="brand">
          <span className="brand-lamp">🪔</span>
          <span>
            <strong>Maha Deepam</strong>
            <small>Annadhanam Seva</small>
          </span>
        </a>

        <nav className="main-nav">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#annadhanam">Annadhanam</a>
          <a href="#donation-section">Donate</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      {/* Hero Section */}
      <section
        id="home"
        className="hero-section"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        <div className="hero-overlay">
          <div className="hero-content">
            <h1>Maha Deepam<br />Annadhanam Seva</h1>

            <h2>A Sacred Offering of Food</h2>

            <div className="hero-divider">❧</div>

            <p>
              Feed an Adiyavar. Offer a Prayer.
              Share the Blessings.
            </p>

            <button
              className="hero-donate-button"
              onClick={scrollToDonation}
            >
              Donate Now →
            </button>
          </div>
        </div>
      </section>

      {/* Why Annadhanam Section */}
      <section id="about" className="about-section">
        <div className="about-content" id="annadhanam">

          <div className="about-text">
            <h2>Why Offer Annadhanam?</h2>

            <div className="section-decoration">❧</div>

            <p>
              Annadhanam – the offering of food – is considered
              one of the highest forms of service in our tradition.
              It nourishes the body, brings comfort to the mind
              and expresses compassion, gratitude and devotion.
            </p>

            <p>
              During the sacred Maha Deepam period, thousands of
              devotees, sadhus, volunteers and visitors gather in
              Tiruvannamalai. Through this seva, we aim to provide
              wholesome meals with love and respect.
            </p>

            <p>
              Through a simple act of offering food, you can
              touch another life and become part of this
              meaningful service.
            </p>
          </div>

          <div className="about-image">
            <img
              src={annadhanamImage}
              alt="Volunteers offering food as Annadhanam"
            />
          </div>

        </div>

        {/* Seva Highlights */}
        <div className="seva-highlights">
          <div className="seva-item">
            <span>🪷</span>
            <h3>A Timeless Seva</h3>
            <p>A practice rooted in our spiritual heritage</p>
          </div>

          <div className="seva-item">
            <span>🙏</span>
            <h3>Serve Devotees</h3>
            <p>Support sadhus, volunteers and pilgrims</p>
          </div>

          <div className="seva-item">
            <span>♡</span>
            <h3>Share Abundance</h3>
            <p>Turn your contribution into a meaningful act</p>
          </div>

          <div className="seva-item">
            <span>🪔</span>
            <h3>Receive Blessings</h3>
            <p>A simple act that brings fulfilment</p>
          </div>
        </div>
      </section>

      {/* Existing Donation Form and Tracker */}
      <section id="donation-section" className="donation-section">
        <div className="donation-dashboard">

          <div className="donation-form-column">
            <Donation />
          </div>

          <div className="donation-tracker-column">
            <DonationTracker />
          </div>

        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="site-footer">

        <div className="footer-content">

          <div className="footer-brand">
            <span>🪔</span>
            <h2>Maha Deepam</h2>
            <p>Annadhanam Seva</p>
            <p>Feed an Adiyavar. Offer a Prayer.</p>
          </div>

          <div className="footer-contact">
            <h3>Contact Us</h3>
            <p>For campaign and donation enquiries</p>
            <p>Email: Your contact email</p>
          </div>

          <div className="footer-links">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#about">About Annadhanam</a>
            <a href="#donation-section">Make a Donation</a>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 Maha Deepam Annadhanam Seva</p>
          <p>With devotion, compassion and gratitude.</p>
        </div>

      </footer>

    </div>
  );
}

export default App;
