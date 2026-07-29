import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Splash from './pages/Splash';
import Dashboard from './pages/Dashboard';
import Donations from './pages/Donations';
import Expenses from './pages/Expenses';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Members from './pages/Members';
import BottomNav from './components/BottomNav';

function AppContent() {
  const location = useLocation();
  const showNav = location.pathname !== '/';

  return (
    <div className="app-container">
      <div className={showNav ? 'content-wrapper' : ''}>
        <Routes>
          <Route path="/"          element={<Splash />} />
          <Route path="/login"     element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/donations" element={<Donations />} />
          <Route path="/expenses"  element={<Expenses />} />
          <Route path="/reports"   element={<Reports />} />
          <Route path="/members"   element={<Members />} />
          <Route path="/settings"  element={<Settings />} />
          <Route path="*"          element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
      {showNav && <BottomNav />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
