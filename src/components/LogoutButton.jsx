
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import "./LogoutButton.css";

function LogoutButton() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("campusconnectToken");
    localStorage.removeItem("campusconnectSession");
    navigate("/login", { replace: true });
  };

  return (
    <button
      type="button"
      className="logout-button"
      onClick={handleLogout}
    >
      <LogOut size={18} />
      <span>Log Out</span>
    </button>
  );
}

export default LogoutButton;
