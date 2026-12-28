import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Studio from "./pages/Studio";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import Explore from "./pages/Explore";

function AppContent() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token")),
  );

  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/");
  };

  if (!isLoggedIn) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Studio
            onLogout={handleLogout}
            onOpenProfile={() => navigate("/my-profile")}
            onOpenExplore={() => navigate("/explore")}
          />
        }
      />
      <Route
        path="/explore"
        element={
          <Explore
            onBack={() => navigate("/")}
            onOpenArtist={(username) => navigate(`/artist/${username}`)}
          />
        }
      />

      <Route
        path="/my-profile"
        element={<Profile onBack={() => navigate("/")} />}
      />

      <Route
        path="/artist/:username"
        element={<PublicProfile onBack={() => navigate("/")} />}
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
