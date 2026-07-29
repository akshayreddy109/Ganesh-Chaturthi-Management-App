import { useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, FileSpreadsheet, ChevronRight } from 'lucide-react';
import {
  fetchSummary,
  fetchDonationReport,
  fetchExpenseReport,
  fetchDailyReport,
  fetchMonthlyReport,
} from '../services/reportService';
import { formatCurrency } from '../utils/format';

const Reports = () => {
  const location = useLocation();
  const [summary, setSummary] = useState(null);
  const [dailyReport, setDailyReport] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    try {
      setError('');
      const [summaryData, , , daily, monthly] = await Promise.all([
        fetchSummary(),
        fetchDonationReport(),
        fetchExpenseReport(),
        fetchDailyReport(),
        fetchMonthlyReport(),
      ]);
      setSummary(summaryData);
      setDailyReport(daily);
      setMonthlyReport(monthly);
    } catch (err) {
      setError(err.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    loadReports();
  }, [loadReports, location.key]);

  const hasData = summary && (summary.totalDonations > 0 || summary.totalExpenses > 0);

  return (
    <div className="animate-fade-in pb-10">
      <div className="flex justify-between items-center mb-8 stagger-1 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
        <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
        <button className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-white active:scale-95 transition-transform">
          <Download size={20} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 stagger-2">
        <div className="glass-card p-5 rounded-[24px]">
          <p className="text-xs text-secondary font-semibold uppercase tracking-widest mb-2">Collected</p>
          <p className="text-xl font-bold text-white">
            {loading ? '...' : `₹${summary?.formatted.totalDonations ?? '0'}`}
          </p>
        </div>
        <div className="glass-card p-5 rounded-[24px]">
          <p className="text-xs text-secondary font-semibold uppercase tracking-widest mb-2">Spent</p>
          <p className="text-xl font-bold text-white">
            {loading ? '...' : `₹${summary?.formatted.totalExpenses ?? '0'}`}
          </p>
        </div>
        <div className="glass-card p-5 rounded-[24px]">
          <p className="text-xs text-secondary font-semibold uppercase tracking-widest mb-2">Balance</p>
          <p className="text-xl font-bold text-white">
            {loading ? '...' : `₹${summary?.formatted.balance ?? '0'}`}
          </p>
        </div>
        <div className="glass-card p-5 rounded-[24px]">
          <p className="text-xs text-secondary font-semibold uppercase tracking-widest mb-2">Donors</p>
          <p className="text-xl font-bold text-white">
            {loading ? '...' : (summary?.donorCount ?? 0)}
          </p>
        </div>
      </div>

      <h3 className="text-xs font-semibold text-tertiary uppercase tracking-widest mb-3 ml-2 stagger-3">Analytics</h3>
      <div className="glass-card p-6 mb-8 stagger-3 rounded-[32px] flex flex-col min-h-[200px] relative overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center flex-1">
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>Loading reports...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center flex-1">
            <p style={{ color: '#F87171', fontSize: '0.9rem' }}>{error}</p>
            <button onClick={loadReports} className="view-all-btn" style={{ marginTop: 12 }}>Retry</button>
          </div>
        ) : !hasData ? (
          <div className="flex flex-col items-center justify-center flex-1">
            <span style={{ fontSize: '2.5rem', marginBottom: 12 }}>📊</span>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', fontWeight: 500 }}>No data yet</p>
            <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', marginTop: 4, textAlign: 'center' }}>
              Charts will appear once donations and expenses are recorded
            </p>
          </div>
        ) : (
          <div className="w-full">
            <p className="text-xs text-tertiary uppercase tracking-widest mb-3">Daily Report</p>
            {dailyReport.slice(0, 5).map((day) => (
              <div key={day.date} className="flex justify-between items-center py-2 border-b border-white border-opacity-5">
                <span className="text-sm text-secondary">{day.date}</span>
                <div className="text-right">
                  <span className="text-sm" style={{ color: '#34D399' }}>+₹{formatCurrency(day.donations)}</span>
                  <span className="text-sm ml-3" style={{ color: '#F87171' }}>-₹{formatCurrency(day.expenses)}</span>
                </div>
              </div>
            ))}

            <p className="text-xs text-tertiary uppercase tracking-widest mb-3 mt-6">Monthly Report</p>
            {monthlyReport.map((month) => (
              <div key={month.month} className="flex justify-between items-center py-2 border-b border-white border-opacity-5">
                <span className="text-sm text-secondary">{month.month}</span>
                <div className="text-right">
                  <span className="text-sm" style={{ color: '#34D399' }}>+₹{formatCurrency(month.donations)}</span>
                  <span className="text-sm ml-3" style={{ color: '#F87171' }}>-₹{formatCurrency(month.expenses)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <h3 className="text-xs font-semibold text-tertiary uppercase tracking-widest mb-3 ml-2 stagger-4">Export Data</h3>
      <div className="glass-card rounded-[24px] p-2 flex flex-col gap-1 stagger-4 mb-10">
        <button type="button" className="p-4 flex items-center gap-4 text-left w-full border-b border-white border-opacity-5 bg-transparent">
          <div className="w-10 h-10 rounded-full bg-opacity-10 flex items-center justify-center text-white">
            <Download size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-base text-white">Download PDF</h4>
            <p className="text-xs text-secondary mt-1">Complete summary with charts</p>
          </div>
          <ChevronRight size={18} className="text-tertiary" />
        </button>
        <button type="button" className="p-4 flex items-center gap-4 text-left w-full bg-transparent">
          <div className="w-10 h-10 rounded-full bg-opacity-10 flex items-center justify-center text-white">
            <FileSpreadsheet size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-semibold text-base text-white">Export to Excel</h4>
            <p className="text-xs text-secondary mt-1">Detailed tabular data for audit</p>
          </div>
          <ChevronRight size={18} className="text-tertiary" />
        </button>
      </div>
    </div>
  );
};

export default Reports;
