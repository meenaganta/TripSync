import { Routes, Route } from "react-router-dom";
import PublicLayout from "../layouts/PublicLayout";
import DashboardLayout from "../layouts/DashboardLayout";
import Home from "../pages/Home";
import Explore from "../pages/Explore";
import About from "../pages/About";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Dashboard from "../pages/Dashboard";
import CreateTrip from "../pages/CreateTrip";
import Trips from "../pages/Trips";
import EditTrip from "../pages/EditTrip";
import NotFound from "../pages/NotFound";
import ProtectedRoute from "./ProtectedRoute";
import Expenses from "../pages/Expenses";
import Packing from "../pages/Packing";
import Profile from "../pages/Profile";
import Settings from "../pages/Settings";
import Itinerary from "../pages/Itinerary";
import Invitations from "../pages/Invitations";
import Notifications from "../pages/Notifications";
import ScrollToTop from "../components/common/ScrollToTop";

function AppRoutes() {
  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/create-trip" element={<CreateTrip />} />
            <Route path="/trips" element={<Trips />} />
            <Route path="/trips/:id/edit" element={<EditTrip />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/packing" element={<Packing />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/itinerary" element={<Itinerary />} />
            <Route path="/invitations" element={<Invitations />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default AppRoutes;