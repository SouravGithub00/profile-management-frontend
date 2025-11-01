import { Routes, Route } from "react-router-dom";
import Layout from "@/components/Layout";
import Profile from "@/pages/Profile";
import Login from "@/pages/Login";
import { useAuth } from "@/contexts/AuthContext";
import GitHubRepos from "@/pages/GitHubRepos";


export default function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-gray-600">
        Checking authentication...
      </div>
    );
  }

  return (
      <Routes>

        {user ? (
          <Route element={<Layout />}>
            <Route path="/profile" element={<Profile user={user} />} />
            <Route path="/repos" element={<GitHubRepos />} />
            <Route path="*" element={<Profile user={user} />} />
          </Route>
        ) : (
          <Route path="*" element={<Login/>} />
        )}
      </Routes>
  );
}
