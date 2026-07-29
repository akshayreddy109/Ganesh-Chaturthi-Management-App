import { useState, useEffect, useCallback } from 'react';
import { Plus, ChevronRight, ArrowLeft, Image as ImageIcon, Trash2, Pencil } from 'lucide-react';
import {
  fetchExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
} from '../services/expenseService';
import { formatCurrency } from '../utils/format';

const emptyForm = { name: '', paidTo: '', category: '', amount: '', notes: '', billImage: '' };

const Expenses = () => {
  const [view, setView] = useState('list');
  const [expenses, setExpenses] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const loadExpenses = useCallback(async () => {
    try {
      setError('');
      const data = await fetchExpenses();
      setExpenses(data);
    } catch (err) {
      setError(err.message || 'Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const handleBillImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setFormData((prev) => ({ ...prev, billImage: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (view === 'edit' && selected) {
        await updateExpense(selected.id, formData);
        setView('list');
        setSelected(null);
        setFormData(emptyForm);
      } else {
        await createExpense(formData);
        setView('list');
        setFormData(emptyForm);
      }
      await loadExpenses();
    } catch (err) {
      setError(err.message || 'Failed to save expense');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected || !window.confirm('Delete this expense?')) return;
    setSaving(true);
    try {
      await deleteExpense(selected.id);
      setSelected(null);
      setView('list');
      await loadExpenses();
    } catch (err) {
      setError(err.message || 'Failed to delete expense');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (item) => {
    setSelected(item);
    setFormData({
      name: item.name,
      paidTo: item.paidTo,
      category: item.category,
      amount: String(item.amount),
      notes: item.notes,
      billImage: item.billImage,
    });
    setView('edit');
  };

  const filtered = expenses.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.paidTo.toLowerCase().includes(search.toLowerCase())
  );

  if (view === 'detail' && selected) {
    return (
      <div className="animate-slide-up pb-10">
        <div className="flex items-center mb-8 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
          <button onClick={() => { setView('list'); setSelected(null); }} className="p-2 text-secondary hover:text-white mr-2 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-xl font-bold tracking-tight">Expense Details</h2>
        </div>
        <div className="glass-card p-6 rounded-[24px] mb-6">
          <h3 className="text-2xl font-bold text-white mb-1">{selected.name}</h3>
          <p className="text-3xl font-bold" style={{ color: '#F87171' }}>-₹{formatCurrency(selected.amount)}</p>
          <p className="text-sm text-secondary mt-4">{selected.date}</p>
          {selected.paidTo && <p className="text-sm text-secondary mt-1">Paid to: {selected.paidTo}</p>}
          {selected.category && <p className="text-sm text-secondary mt-1">Category: {selected.category}</p>}
          {selected.notes && <p className="text-sm text-secondary mt-2">{selected.notes}</p>}
          {selected.billImage && (
            <img src={selected.billImage} alt="Bill" className="mt-4 rounded-2xl max-h-48 w-full object-cover" />
          )}
        </div>
        {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}
        <div className="flex gap-3">
          <button onClick={() => openEdit(selected)} className="glass-button flex-1 py-4 text-base flex items-center justify-center gap-2 font-semibold text-white"
            style={{ background: 'rgba(251,146,60,0.15)', border: '1px solid rgba(251,146,60,0.3)' }}>
            <Pencil size={18} /> Edit
          </button>
          <button onClick={handleDelete} disabled={saving} className="glass-card flex-1 py-4 text-base flex items-center justify-center gap-2 text-red-400">
            <Trash2 size={18} /> Delete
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
          <h2 className="text-xl font-bold tracking-tight">{view === 'edit' ? 'Edit Expense' : 'New Expense'}</h2>
        </div>

        {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}

        <form onSubmit={handleSave} className="flex flex-col gap-6">
          <div className="glass-card p-1 flex flex-col rounded-[24px]">
            <input type="text" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base border-b border-white border-opacity-5"
              required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Expense Name *" />
            <input type="text" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base border-b border-white border-opacity-5"
              required value={formData.paidTo} onChange={e => setFormData({...formData, paidTo: e.target.value})} placeholder="Paid To (Person / Shop) *" />
            <input type="text" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base"
              value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} placeholder="Category (e.g. Decoration)" />
          </div>

          <div className="glass-card p-1 rounded-[24px]">
            <div className="p-4 flex items-center gap-4">
              <span className="text-2xl text-secondary">₹</span>
              <input type="number" className="w-full bg-transparent border-none text-white text-3xl font-bold focus:outline-none"
                required min="1" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="0" />
            </div>
          </div>

          <label className="glass-card rounded-[24px] p-4 flex items-center justify-center gap-3 border border-dashed border-white border-opacity-20 cursor-pointer text-secondary">
            <input type="file" accept="image/*" className="hidden" onChange={handleBillImage} />
            <ImageIcon size={20} />
            <span className="text-sm font-medium">{formData.billImage ? 'Bill image attached ✓' : 'Attach Bill Image'}</span>
          </label>

          <div className="glass-card p-1 flex flex-col rounded-[24px]">
            <textarea className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base resize-none" rows="2"
              value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Notes (optional)" />
          </div>

          <div className="mt-2 mb-10">
            <button type="submit" disabled={saving} className="glass-button w-full py-4 text-base font-semibold text-white active:scale-95 transition-transform"
              style={{ background: 'rgba(251,146,60,0.15)', border: '1px solid rgba(251,146,60,0.3)' }}>
              {saving ? 'Saving...' : '💸 \u00a0 Save Expense'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8 stagger-1 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
        <h2 className="text-3xl font-bold tracking-tight">Expenses</h2>
        <button onClick={() => setView('add')} className="w-10 h-10 rounded-full glass-card flex items-center justify-center text-white active:scale-95 transition-transform">
          <Plus size={20} />
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading expenses...</p>
        </div>
      ) : error && expenses.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center' }}>
          <p style={{ color: '#F87171' }}>{error}</p>
          <button onClick={loadExpenses} className="glass-button px-6 py-2 text-sm">Retry</button>
        </div>
      ) : expenses.length === 0 ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center',
        }}>
          <span style={{ fontSize: '3rem' }}>💸</span>
          <p style={{ fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>No expenses yet</p>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.25)' }}>
            Tap the <strong>+</strong> button to record an expense
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 stagger-2">
            <div className="relative">
              <input type="text" className="glass-input pl-11 rounded-2xl" placeholder="Search expenses..."
                value={search} onChange={e => setSearch(e.target.value)} />
              <svg className="w-5 h-5 absolute left-4 top-4 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <h3 className="text-xs font-semibold text-tertiary uppercase tracking-widest mb-3 ml-2 stagger-3">
            All Expenses ({filtered.length})
          </h3>

          <div className="glass-card rounded-[24px] p-2 flex flex-col gap-1 stagger-3 mb-8">
            {filtered.map((item, idx) => (
              <button key={item.id} onClick={() => { setSelected(item); setView('detail'); }}
                className={`p-4 flex justify-between items-center text-left w-full ${idx !== filtered.length - 1 ? 'border-b border-white border-opacity-5' : ''}`}>
                <div className="flex-1">
                  <h3 className="font-semibold text-base text-white">{item.name}</h3>
                  <p className="text-xs text-secondary mt-1">{item.date} • {item.paidTo}</p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <h3 className="font-semibold text-base" style={{ color: '#F87171' }}>-₹{formatCurrency(item.amount)}</h3>
                  <ChevronRight size={18} className="text-tertiary" />
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Expenses;
