import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CreateTrip from './pages/CreateTrips';
import BuildItinerary from './pages/BuildItinerary';
import Trips from './pages/Trips';
import Explore from './pages/Explore';
import Calendar from './pages/Calendar';
import Profile from './pages/Profile';
import TripView from './pages/TripView';
import SharedTrip from './pages/SharedTrip';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create-trip" element={<CreateTrip />} />
        <Route path="/trip/:tripId/edit" element={<BuildItinerary />} />
        <Route path="/trip/:tripId" element={<TripView />} />
        <Route path="/trips" element={<Trips />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/shared/:tripId" element={<SharedTrip />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
