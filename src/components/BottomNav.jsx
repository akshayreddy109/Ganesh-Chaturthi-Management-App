import { useNavigate, useLocation } from 'react-router-dom';
import { Home, PlusCircle, MinusSquare, BarChart2, Settings } from 'lucide-react';
import './BottomNav.css';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: <Home size={22} />, label: 'Home', path: '/dashboard' },
    { icon: <PlusCircle size={22} />, label: 'Donations', path: '/donations' },
    { icon: <MinusSquare size={22} />, label: 'Expenses', path: '/expenses' },
    { icon: <BarChart2 size={22} />, label: 'Reports', path: '/reports' },
    { icon: <Settings size={22} />, label: 'Settings', path: '/settings' },
  ];

  const isActive = (path) => {
    if (path === '/dashboard' && location.pathname === '/dashboard') return true;
    if (path !== '/dashboard' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="bottom-nav-wrapper">
      <div className="bottom-nav-container">
        {navItems.map((item, idx) => (
          <button
            key={idx}
            onClick={() => navigate(item.path)}
            className={`bottom-nav-item ${isActive(item.path) ? 'active' : ''}`}
          >
            <div className="nav-icon">{item.icon}</div>
            {isActive(item.path) && <div className="nav-indicator"></div>}
          </button>
        ))}
      </div>
    </div>
  );
};

export default BottomNav;
