function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">Hospital queue and waiting-time management</p>
        <h1>Know your place in the queue.</h1>
        <p>
          Book a consultation token and follow your estimated waiting time.
        </p>
        <a className="primary-link" href="#doctors">
          Browse doctors
        </a>
      </div>

      {/* This image is served from the frontend/public folder */}
      <img
        className="hero-image"
        src="/doctors-team.png"
        alt="Doctors providing hospital care"
      />
    </section>
  );
}

export default Hero;