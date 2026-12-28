import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUsers } from "../services/adminService";
import LogoutButton from "../components/LogoutButton";
import StaffAccountForm from "../components/StaffAccountForm";
import UserEditForm from "../components/UserEditForm";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingUser, setEditingUser] = useState(null);

  // Load accounts when the page opens
  useEffect(() => {
    async function loadUsers() {
      try {
        setUsers(await getUsers());
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load users."
        );
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  // Automatically scroll to the edit form when a user is selected
useEffect(() => {
  if (editingUser) {
    document.getElementById("edit-user-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
}, [editingUser]);

  // Update the directory after editing a user
  function handleUserSaved(updatedUser) {
    setUsers((previous) =>
      previous.map((user) =>
        user._id === updatedUser._id ? updatedUser : user
      )
    );

    setEditingUser(null);
  }

  return (
    <main className="admin-dashboard">
      <header className="dashboard-topbar">
        <Link to="/" aria-label="MediQueue home">
          <img src="/mediqueue-logo.svg" alt="MediQueue" />
        </Link>

        <span>Admin portal</span>

        <LogoutButton />
      </header>

      <section className="staff-welcome">
        <p className="section-label">Administration</p>
        <h1>User directory</h1>
        <p>View and manage patient and staff accounts.</p>

        <Link className="admin-back-link" to="/admin/dashboard">
          ← Back to overview
        </Link>
      </section>

      {/* Create a new staff account */}
      <StaffAccountForm
        onCreated={(user) =>
          setUsers((previous) => [user, ...previous])
        }
      />

      {/* Show the edit form when a user is selected */}
      {editingUser && (
        <UserEditForm
          key={editingUser._id}
          user={editingUser}
          onCancel={() => setEditingUser(null)}
          onSaved={handleUserSaved}
        />
      )}

      <section className="admin-doctor-stats">
        <h2>All users</h2>

        {loading && <p>Loading users...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading && !error && (
          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6">No users found.</td>
                  </tr>
                ) : (
                  users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email || "—"}</td>
                      <td>{user.phone || "—"}</td>
                      <td>{user.role}</td>

                      <td>
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      {/* Open the selected user's edit form */}
                      <td>
                        <button
                          type="button"
                          className="edit-user-btn"
                          onClick={() => setEditingUser(user)}
                        >
                          Edit
                        </button>
                      </td>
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

export default AdminUsers;