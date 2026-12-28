function HowItWorks() {
  return (
    <section id="how-it-works" className="how-it-works">
      <p className="section-label">Your visit, made simpler</p>
      <h2>How MediQueue works</h2>
      <p className="section-description">
        Three simple steps to help you manage your hospital visit.
      </p>

      <div className="steps-list">
        <article className="step-card">
          <div className="step-card-heading">
            {/* Doctor icon */}
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="15" r="7" />
              <path d="M10 40c1.5-8 6-12 14-12s12.5 4 14 12" />
            </svg>
            <span>01</span>
          </div>
          <h3>Choose a doctor</h3>
          <p>Browse available doctors and find the right specialist for your visit.</p>
          <a href="#doctors">View doctors →</a>
        </article>

        <article className="step-card">
          <div className="step-card-heading">
            {/* Token or appointment icon */}
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path d="M12 11h24v26H12z" />
              <path d="M18 18h12M18 24h12M18 30h8" />
            </svg>
            <span>02</span>
          </div>
          <h3>Book a token</h3>
          <p>Get an online token, or ask reception to register your walk-in visit.</p>
          <a href="/register">Get started →</a>
        </article>

        <article className="step-card">
          <div className="step-card-heading">
            {/* Queue and waiting-time icon */}
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="16" />
              <path d="M24 14v11l8 5" />
            </svg>
            <span>03</span>
          </div>
          <h3>Follow your queue</h3>
          <p>Check your token status and estimated waiting time.</p>
          <a href="#track-token">Track a token →</a>
        </article>
      </div>
    </section>
  );
}

export default HowItWorks;