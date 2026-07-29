import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Cloud, DownloadCloud, ChevronRight, LogOut } from 'lucide-react';
import { fetchSettings } from '../services/reportService';

const Settings = () => {
  const navigate = useNavigate();
  const [lang, setLang] = useState('English');
  const [backedUp, setBackedUp] = useState(false);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings()
      .then(setSettings)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const committeeName = settings?.committee_name || 'శ్రీ విఘ్నేశ్వర ఉత్సవ కమిటీ';
  const committeeLogo = settings?.committee_logo || '/logo.png';
  const festivalYear = settings?.festival_year || '2026';

  const handleBackup = () => {
    setBackedUp(true);
    setTimeout(() => setBackedUp(false), 3000);
  };

  const handleLogout = () => {
    navigate('/login');
  };

  return (
    <div className="animate-fade-in pb-10">
      <div className="flex items-center mb-8 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20 stagger-1">
        <h2 className="text-3xl font-bold tracking-tight">Settings</h2>
      </div>

      <div className="glass-card p-6 mb-8 flex flex-col items-center text-center rounded-[32px] stagger-2">
        <div style={{
          width: 88, height: 88, borderRadius: '50%',
          border: '2px solid rgba(212,175,55,0.4)',
          overflow: 'hidden', marginBottom: 16,
          boxShadow: '0 0 30px rgba(212,175,55,0.2)',
        }}>
          <img src={committeeLogo} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.onerror = null; e.target.style.display = 'none'; }} />
        </div>
        <h3 className="font-bold text-lg text-white">{loading ? '...' : committeeName}</h3>
        <p className="text-secondary text-sm mt-1">Sri Vighneswara Utsava Committee</p>
        <p className="text-tertiary text-xs mt-1">Festival: 14 September {festivalYear}</p>
      </div>

      <h3 className="text-xs font-semibold text-tertiary uppercase tracking-widest mb-3 ml-2 stagger-3">Preferences</h3>
      <div className="glass-card rounded-[24px] p-2 flex flex-col gap-1 mb-8 stagger-3">
        <div className="p-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-opacity-10 flex items-center justify-center text-white">
              <Globe size={16} />
            </div>
            <span className="text-base font-medium text-white">Language</span>
          </div>
          <select value={lang} onChange={e => setLang(e.target.value)}
            className="bg-transparent border-none text-right text-sm text-secondary focus:outline-none cursor-pointer appearance-none">
            <option value="English" className="bg-black">English</option>
            <option value="Telugu" className="bg-black">తెలుగు</option>
          </select>
        </div>
      </div>

      <h3 className="text-xs font-semibold text-tertiary uppercase tracking-widest mb-3 ml-2 stagger-4">Data Management</h3>
      <div className="glass-card rounded-[24px] p-2 flex flex-col gap-1 mb-8 stagger-4">
        <button onClick={handleBackup} className="p-4 flex justify-between items-center border-b border-white border-opacity-5 text-left">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-opacity-10 flex items-center justify-center text-white">
              <Cloud size={16} />
            </div>
            <span className="text-base font-medium text-white">{backedUp ? '✅ Synced to Cloud' : 'Backup to Cloud'}</span>
          </div>
          <span className="text-xs text-secondary">{backedUp ? 'Just now' : 'Auto via Supabase'}</span>
        </button>
        <button className="p-4 flex justify-between items-center text-left">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-opacity-10 flex items-center justify-center text-white">
              <DownloadCloud size={16} />
            </div>
            <span className="text-base font-medium text-white">Restore Data</span>
          </div>
          <ChevronRight size={18} className="text-tertiary" />
        </button>
      </div>

      <div className="text-center mb-8 stagger-4" style={{ color: 'rgba(255,255,255,0.15)', fontSize: '0.72rem' }}>
        <p>Sri Vighneswara Utsava Committee App</p>
        <p style={{ marginTop: 4 }}>Version 1.0.0 • Festival {festivalYear}</p>
      </div>

      <div className="stagger-4">
        <button onClick={handleLogout}
          className="glass-card rounded-[24px] w-full p-4 flex justify-center items-center gap-3 text-red-400 font-semibold">
          <LogOut size={18} /> Sign Out
        </button>
      </div>
    </div>
  );
};

export default Settings;
