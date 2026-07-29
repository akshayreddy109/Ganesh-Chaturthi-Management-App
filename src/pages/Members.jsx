import { useState, useEffect, useCallback } from 'react';
import { Phone, Plus, ArrowLeft, Trash2, Pencil } from 'lucide-react';
import { fetchMembers, createMember, updateMember, deleteMember } from '../services/memberService';

const ROLES = ['President', 'Vice President', 'Treasurer', 'Secretary', 'Joint Secretary', 'Volunteer', 'Member'];
const emptyForm = { name: '', role: '', phone: '' };

const Members = () => {
  const [view, setView] = useState('list');
  const [members, setMembers] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadMembers = useCallback(async () => {
    try {
      setError('');
      const data = await fetchMembers();
      setMembers(data);
    } catch (err) {
      setError(err.message || 'Failed to load members');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (view === 'edit' && selected) {
        await updateMember(selected.id, formData);
      } else {
        await createMember(formData);
      }
      setView('list');
      setSelected(null);
      setFormData(emptyForm);
      await loadMembers();
    } catch (err) {
      setError(err.message || 'Failed to save member');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected || !window.confirm('Remove this member?')) return;
    setSaving(true);
    try {
      await deleteMember(selected.id);
      setSelected(null);
      setView('list');
      await loadMembers();
    } catch (err) {
      setError(err.message || 'Failed to delete member');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (item) => {
    setSelected(item);
    setFormData({ name: item.name, role: item.role, phone: item.phone });
    setView('edit');
  };

  if (view === 'detail' && selected) {
    return (
      <div className="animate-slide-up pb-10">
        <div className="flex items-center mb-8 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
          <button onClick={() => { setView('list'); setSelected(null); }} className="p-2 text-secondary hover:text-white mr-2 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-xl font-bold tracking-tight">Member Details</h2>
        </div>
        <div className="glass-card p-6 rounded-[24px] mb-6 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full border border-white border-opacity-20 flex items-center justify-center font-semibold text-2xl mb-4"
            style={{ background: 'rgba(212,175,55,0.08)', color: '#D4AF37' }}>
            {selected.initial}
          </div>
          <h3 className="text-2xl font-bold text-white">{selected.name}</h3>
          <p className="text-[11px] text-tertiary uppercase tracking-widest mt-2">{selected.role || 'Member'}</p>
          {selected.phone && <p className="text-sm text-secondary mt-3">📞 {selected.phone}</p>}
        </div>
        {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}
        <div className="flex gap-3">
          <button onClick={() => openEdit(selected)} className="glass-button glass-button-primary flex-1 py-4 text-base flex items-center justify-center gap-2">
            <Pencil size={18} /> Edit
          </button>
          <button onClick={handleDelete} disabled={saving} className="glass-card flex-1 py-4 text-base flex items-center justify-center gap-2 text-red-400">
            <Trash2 size={18} /> Remove
          </button>
        </div>
      </div>
    );
  }

  if (view === 'add' || view === 'edit') {
    return (
      <div className="animate-slide-up pb-10">
        <div className="flex items-center mb-8 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
          <button onClick={() => { setView(selected ? 'detail' : 'list'); if (!selected) setFormData(emptyForm); }} className="p-2 text-secondary hover:text-white mr-2 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-xl font-bold tracking-tight">{view === 'edit' ? 'Edit Member' : 'Add Member'}</h2>
        </div>

        {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}

        <form onSubmit={handleSave} className="flex flex-col gap-6">
          <div className="glass-card p-1 flex flex-col rounded-[24px]">
            <input type="text" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base border-b border-white border-opacity-5"
              required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Full Name *" />
            <input type="tel" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base"
              value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone Number" />
          </div>

          <div>
            <label className="block text-secondary text-xs uppercase tracking-wide font-semibold ml-4 mb-3">Role</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {ROLES.map(r => (
                <button type="button" key={r}
                  onClick={() => setFormData({...formData, role: r})}
                  style={{
                    padding: '8px 16px', borderRadius: 9999,
                    fontSize: '0.82rem', fontWeight: 500,
                    border: formData.role === r ? 'none' : '1px solid rgba(255,255,255,0.1)',
                    background: formData.role === r
                      ? 'linear-gradient(135deg, #F3E5AB, #D4AF37, #AA8C2C)'
                      : 'rgba(255,255,255,0.04)',
                    color: formData.role === r ? '#1A0B0E' : 'rgba(255,255,255,0.5)',
                    cursor: 'pointer', transition: 'all 0.2s',
                  }}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-2 mb-10">
            <button type="submit" disabled={saving} className="glass-button glass-button-primary w-full py-4 text-base">
              {saving ? 'Saving...' : view === 'edit' ? '👤 \u00a0 Save Member' : '👤 \u00a0 Add Member'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="animate-fade-in pb-10">
      <div className="flex justify-between items-center mb-8 stagger-1 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
        <h2 className="text-3xl font-bold tracking-tight">Members</h2>
        <button onClick={() => setView('add')} className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-white active:scale-95 transition-transform">
          <Plus size={20} />
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading members...</p>
        </div>
      ) : error && members.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center' }}>
          <p style={{ color: '#F87171' }}>{error}</p>
          <button onClick={loadMembers} className="glass-button glass-button-primary px-6 py-2 text-sm">Retry</button>
        </div>
      ) : members.length === 0 ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center',
        }}>
          <span style={{ fontSize: '3rem' }}>👥</span>
          <p style={{ fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>No members added</p>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.25)' }}>
            Tap the <strong>+</strong> button to add a committee member
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-[24px] p-2 flex flex-col gap-1 stagger-2 mb-8">
          {members.map((item, idx) => (
            <div key={item.id} className={`p-4 flex justify-between items-center ${idx !== members.length - 1 ? 'border-b border-white border-opacity-5' : ''}`}>
              <button onClick={() => { setSelected(item); setView('detail'); }} className="flex items-center gap-4 flex-1 text-left">
                <div className="w-12 h-12 rounded-full border border-white border-opacity-20 flex items-center justify-center font-semibold text-lg"
                  style={{ background: 'rgba(212,175,55,0.08)', color: '#D4AF37' }}>
                  {item.initial}
                </div>
                <div>
                  <h3 className="font-semibold text-base text-white">{item.name}</h3>
                  <p className="text-[11px] text-tertiary uppercase tracking-widest mt-1">{item.role || 'Member'}</p>
                </div>
              </button>
              {item.phone ? (
                <a href={`tel:${item.phone.replace(/\s/g, '')}`}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white active:scale-95 transition-transform"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <Phone size={18} />
                </a>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Members;
