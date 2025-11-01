import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-sm p-4 flex justify-between items-center">
      <h1 className="font-semibold text-lg">User Profile Manager</h1>
      <div className="flex gap-4">
        <Button
          variant="ghost"
          onClick={() => navigate("/profile")}
          className={location.pathname === "/profile" ? "border-b-2 border-black rounded-none pb-2 p-1" : "p-1"}
        >
          Profile
        </Button>
        <Button
          variant="ghost"
          onClick={() => navigate("/repos")}
          className={location.pathname === "/repos" ? "border-b-2 border-black rounded-none pb-2 p-1" : "p-1"}
        >
          GitHub Repos
        </Button>
        <Button onClick={handleLogout}>Logout</Button>
      </div>
    </nav>
  );
}
