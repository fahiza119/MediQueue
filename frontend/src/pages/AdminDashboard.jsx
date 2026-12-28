import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAnalytics } from "../services/adminService";
import LogoutButton from "../components/LogoutButton";

function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load hospital statistics
  useEffect(() => {
    async function loadAnalytics() {
      try {
        const data = await getAnalytics();
        setAnalytics(data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load analytics."
        );
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  const metrics = [
    { label: "Total patients", value: analytics?.totalPatients },
    { label: "Total doctors", value: analytics?.totalDoctors },
    { label: "Bookings today", value: analytics?.bookingsToday },
    { label: "Completed today", value: analytics?.completedToday },
    { label: "Missed today", value: analytics?.missedToday },
    { label: "Cancelled today", value: analytics?.cancelledToday },
    {
      label: "Average waiting time",
      value:
        analytics?.averageWaitingTimeMinutes != null
          ? `${analytics.averageWaitingTimeMinutes} min`
          : "No data yet",
    },
  ];

  return (
    <main className="admin-dashboard">
      <header className="dashboard-topbar">
        <Link to="/" aria-label="MediQueue home">
          <img src="/mediqueue-logo.svg" alt="MediQueue" />
        </Link>
        <span>Admin portal</span>
        {/* End the current login session */}
        <LogoutButton />
      </header>

      <section className="staff-welcome">
        <p className="section-label">Administration</p>
        <h1>Hospital overview</h1>
        <p>Review today’s activity and doctor performance.</p>
      </section>

      {loading && <p>Loading analytics...</p>}
      {error && <p role="alert">{error}</p>}

      {analytics && (
        <section
          className="admin-metrics"
          aria-label="Hospital statistics"
        >
          {metrics.map((metric) => (
            <article
              className="admin-metric-card"
              key={metric.label}
            >
              <p>{metric.label}</p>
              <strong>{metric.value ?? "—"}</strong>
            </article>
          ))}
        </section>
      )}

      <section className="admin-tools" aria-label="Admin tools">
        <Link className="admin-tool-card" to="/admin/doctors">
          <div>
            <h2>Doctor management</h2>
            <p>Create and review doctor profiles.</p>
          </div>
          <span>Open →</span>
        </Link>

        <Link className="admin-tool-card" to="/admin/users">
          <div>
            <h2>User directory</h2>
            <p>View patient and staff accounts.</p>
          </div>
          <span>Open →</span>
        </Link>
      </section>

      <section className="admin-doctor-stats">
        <h2>Doctor performance today</h2>

        {analytics && (
          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Bookings</th>
                  <th>Completed</th>
                  <th>Missed</th>
                  <th>Cancelled</th>
                </tr>
              </thead>

              <tbody>
                {analytics.doctorStats.length === 0 ? (
                  <tr>
                    <td colSpan="6">No doctor statistics yet.</td>
                  </tr>
                ) : (
                  analytics.doctorStats.map((doctor) => (
                    <tr key={doctor.doctorId}>
                      <td>{doctor.name}</td>
                      <td>{doctor.specialization}</td>
                      <td>{doctor.bookings}</td>
                      <td>{doctor.completed}</td>
                      <td>{doctor.missed}</td>
                      <td>{doctor.cancelled}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default AdminDashboard;