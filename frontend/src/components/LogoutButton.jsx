import { useNavigate } from "react-router-dom";

function LogoutButton() {
  const navigate = useNavigate();

  // Clear the saved session and return to login
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  }

  return (
    <button type="button" className="logout-button" onClick={handleLogout}>
      Logout
    </button>
  );
}

export default LogoutButton;