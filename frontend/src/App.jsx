import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import { Toaster } from 'sonner';
import Home from './pages/Home';
import Landing from './pages/Landing';
import Explore from './pages/Explore';
import AIGuide from './pages/AIGuide';
import CreatorDashboard from './pages/CreatorDashboard';
import Upload from './pages/Upload';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Translator from './pages/Translator';
import InteractiveMap from './pages/InteractiveMap';
import Wallet from './pages/Wallet';
import HotelDetails from './pages/HotelDetails';
import HotelBooking from './pages/HotelBooking';
import UserBookings from './pages/UserBookings';
import Weather from './pages/Weather';
import Planner from './pages/Planner';
import PlaceDetails from './pages/PlaceDetails';
import Discover from './pages/Discover';
import Payment from './pages/Payment';
import Trips from './pages/Trips';
import DestinationDetails from './pages/DestinationDetails';
import PostPage from './pages/PostPage';
import UserProfile from './pages/UserProfile';
import { AuthContext, AuthProvider } from './context/AuthContext';
import Spinner from './components/ui/Spinner';
import SplashScreen from './components/ui/SplashScreen';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-surface dark:bg-slate-900">
        <Spinner />
        <p className="text-sm font-semibold text-on-surface-variant">Loading…</p>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
};

const RootRoute = () => {
  const { user, loading } = useContext(AuthContext);
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-surface dark:bg-slate-900">
        <Spinner />
        <p className="text-sm font-semibold text-on-surface-variant">Loading…</p>
      </div>
    );
  }
  return user ? <Home /> : <Landing />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<RootRoute />} />
      <Route path="/explore" element={<Explore />} />
      <Route path="/ai-guide" element={<ProtectedRoute><AIGuide /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><CreatorDashboard /></ProtectedRoute>} />
      <Route path="/creator-dashboard" element={<ProtectedRoute><CreatorDashboard /></ProtectedRoute>} />
      <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/discover" element={<Discover />} />
      <Route path="/trips" element={<ProtectedRoute><Trips /></ProtectedRoute>} />
      <Route path="/destination/:slug" element={<DestinationDetails />} />
      <Route path="/post/:id" element={<PostPage />} />
      <Route path="/user/:userId" element={<UserProfile />} />
      <Route path="/book" element={<Discover />} />
      <Route path="/book/hotel/:id" element={<HotelDetails />} />
      <Route path="/book/hotel/:id/checkout" element={<ProtectedRoute><HotelBooking /></ProtectedRoute>} />
      <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
      <Route path="/place/:id" element={<PlaceDetails />} />
      <Route path="/user-bookings" element={<ProtectedRoute><UserBookings /></ProtectedRoute>} />
      <Route path="/translator" element={<ProtectedRoute><Translator /></ProtectedRoute>} />
      <Route path="/map" element={<InteractiveMap />} />
      <Route path="/wallet" element={<ProtectedRoute><Wallet /></ProtectedRoute>} />
      <Route path="/weather" element={<ProtectedRoute><Weather /></ProtectedRoute>} />
      <Route path="/planner" element={<ProtectedRoute><Planner /></ProtectedRoute>} />
      <Route path="/city-guide" element={<Discover />} />
    </Routes>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 6000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AuthProvider>
      <Router>
        <Toaster richColors closeButton position="top-center" className="font-body" />
        {showSplash ? <SplashScreen /> : <AppRoutes />}
      </Router>
    </AuthProvider>
  );
}

export default App;
