import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Plus, Minus, Users, FileText, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { fetchSummary, fetchRecentTransactions } from '../services/reportService';
import { formatCurrency, formatDate } from '../utils/format';
import './Dashboard.css';

const FESTIVAL_DATE = new Date('2026-09-14T00:00:00');

function getDaysLeft() {
  const now = new Date();
  const diff = FESTIVAL_DATE - now;
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState('');
  const [daysLeft, setDaysLeft] = useState(getDaysLeft());
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [summaryData, recentData] = await Promise.all([
        fetchSummary(),
        fetchRecentTransactions(5),
      ]);
      setSummary(summaryData);
      setTransactions(recentData);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const today = new Date();
    setDate(today.toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' }));
    const timer = setInterval(() => setDaysLeft(getDaysLeft()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    setLoading(true);
    loadData();
  }, [loadData, location.key]);

  const quickActions = [
    { icon: <Plus size={22} />,    label: 'Receive',  path: '/donations', color: '#10B981' },
    { icon: <Minus size={22} />,   label: 'Pay',      path: '/expenses',  color: '#F59E0B' },
    { icon: <Users size={22} />,   label: 'Members',  path: '/members',   color: '#6366F1' },
    { icon: <FileText size={22} />,label: 'Reports',  path: '/reports',   color: '#EC4899' },
  ];

  return (
    <div className="dashboard-container">

      <div className="dashboard-header stagger-1">
        <div className="header-left">
          <p className="header-date">{date}</p>
          <h1 className="header-title">
            <span className="greeting-om">ॐ</span> Welcome, Admin
          </h1>
        </div>
        <div className="header-actions">
          <button className="icon-btn" id="notif-btn">
            <Bell size={20} />
          </button>
          <div className="profile-avatar">
            <img
              src="/logo.png"
              alt="Profile"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = `https://ui-avatars.com/api/?name=S+V&background=1A0B0E&color=D4AF37`;
              }}
            />
          </div>
        </div>
      </div>

      <div className="glass-card balance-card stagger-2">
        <div className="balance-card-grain" />
        <div className="balance-header">
          <div>
            <p className="balance-label">Net Balance</p>
            <h2 className="balance-amount">
              {loading ? '...' : `₹${summary?.formatted.balance ?? '0'}`}
            </h2>
          </div>
          <div className="balance-right">
            <div className="currency-pill">INR</div>
          </div>
        </div>
        <div className="balance-stats">
          <div className="stat-block">
            <div className="stat-icon income"><TrendingUp size={14} /></div>
            <div>
              <p className="stat-label">Total In</p>
              <p className="stat-value income-val">
                {loading ? '...' : `₹${summary?.formatted.totalDonations ?? '0'}`}
              </p>
            </div>
          </div>
          <div className="stat-divider" />
          <div className="stat-block">
            <div className="stat-icon expense"><TrendingDown size={14} /></div>
            <div>
              <p className="stat-label">Total Out</p>
              <p className="stat-value expense-val">
                {loading ? '...' : `₹${summary?.formatted.totalExpenses ?? '0'}`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="quick-actions-grid stagger-3">
        {quickActions.map((action, idx) => (
          <button
            key={idx}
            id={`quick-action-${action.label.toLowerCase()}`}
            onClick={() => navigate(action.path)}
            className="quick-action-btn"
          >
            <div className="action-icon-wrapper" style={{ '--action-color': action.color }}>
              <span style={{ color: action.color }}>{action.icon}</span>
            </div>
            <span className="action-label">{action.label}</span>
          </button>
        ))}
      </div>

      <div className="event-banner stagger-3">
        <div className="event-banner-left">
          <span className="event-icon">🪔</span>
          <div>
            <p className="event-title">Ganesh Chaturthi 2026</p>
            <p className="event-sub">14 September 2026 • <strong style={{ color: '#D4AF37' }}>{daysLeft} days</strong> to go</p>
          </div>
        </div>
        <div className="event-countdown-badge">
          <Calendar size={13} style={{ marginBottom: 2 }} />
          <span>{daysLeft}d</span>
        </div>
      </div>

      <div className="section-header stagger-4">
        <h3 className="section-title">Recent Transactions</h3>
        <button className="view-all-btn" onClick={() => navigate('/donations')}>View All →</button>
      </div>

      <div className="glass-card list-container stagger-4">
        {loading ? (
          <div className="empty-state">
            <p className="empty-text">Loading transactions...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p className="empty-text" style={{ color: '#F87171' }}>{error}</p>
            <button onClick={loadData} className="view-all-btn" style={{ marginTop: 12 }}>Retry</button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🙏</span>
            <p className="empty-text">No donations yet</p>
            <p className="empty-sub">Tap <strong>Receive</strong> to record the first donation</p>
          </div>
        ) : (
          transactions.map((tx, idx) => (
            <div key={`${tx.type}-${tx.id}`} className={`p-4 flex justify-between items-center ${idx !== transactions.length - 1 ? 'border-b border-white border-opacity-5' : ''}`}
              style={{ padding: '16px' }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.95rem' }}>{tx.name}</p>
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginTop: 4 }}>
                  {formatDate(tx.createdAt)} • {tx.type === 'donation' ? (tx.ref || 'Donation') : 'Expense'}
                </p>
              </div>
              <p style={{
                fontWeight: 600,
                color: tx.type === 'donation' ? '#34D399' : '#F87171',
              }}>
                {tx.type === 'donation' ? '+' : '-'}₹{formatCurrency(tx.amount)}
              </p>
            </div>
          ))
        )}
      </div>

    </div>
  );
};

export default Dashboard;
