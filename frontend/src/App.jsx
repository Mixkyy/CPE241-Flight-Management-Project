import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './auth/AuthContext.jsx';
import AppShell from './components/AppShell.jsx';

import LoginPage from './pages/Login/LoginPage.jsx';
import Dashboard from './pages/Dashboard/Dashboard.jsx';
import BookingsList from './pages/Bookings/BookingsList.jsx';
import BookingDetail from './pages/Bookings/BookingDetail.jsx';
import AddBooking from './pages/Bookings/AddBooking.jsx';
import FlightSchedule from './pages/Flights/FlightSchedule.jsx';
import AddFlight from './pages/Flights/AddFlight.jsx';
import AircraftTypes from './pages/AircraftType/AircraftTypes.jsx';
import AddAircraftType from './pages/AircraftType/AddAircraftType.jsx';
import SeatConfiguration from './pages/SeatConfiguration/SeatConfiguration.jsx';
import ConfigAircraftSeat from './pages/SeatConfiguration/ConfigAircraftSeat.jsx';
import Airports from './pages/AirportInformation/Airports.jsx';
import AddAirport from './pages/AirportInformation/AddAirport.jsx';
import Passengers from './pages/Passenger/Passengers.jsx';
import PassengerDetail from './pages/Passenger/PassengerDetail.jsx';
import Reports from './pages/Reports/Reports.jsx';
import ReportViewer from './pages/Reports/ReportViewer.jsx';

function RequireAuth({ children }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div style={{ padding: 40, color: '#5b6473' }}>Loading…</div>;
  if (!session) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />

        <Route path="/bookings" element={<BookingsList />} />
        <Route path="/bookings/new" element={<AddBooking />} />
        <Route path="/bookings/:id" element={<BookingDetail />} />

        <Route path="/flights" element={<FlightSchedule />} />
        <Route path="/flights/new" element={<AddFlight />} />

        <Route path="/aircraft-types" element={<AircraftTypes />} />
        <Route path="/aircraft-types/new" element={<AddAircraftType />} />

        <Route path="/seat-configuration" element={<SeatConfiguration />} />
        <Route path="/seat-configuration/new" element={<ConfigAircraftSeat />} />

        <Route path="/airports" element={<Airports />} />
        <Route path="/airports/new" element={<AddAirport />} />

        <Route path="/passengers" element={<Passengers />} />
        <Route path="/passengers/:id" element={<PassengerDetail />} />

        <Route path="/reports" element={<Reports />} />
        <Route path="/reports/:key" element={<ReportViewer />} />

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}
