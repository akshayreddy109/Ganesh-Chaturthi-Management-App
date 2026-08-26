import { useState, useEffect, useCallback } from 'react';
import { Plus, ChevronRight, ArrowLeft, CheckCircle2, Trash2, Pencil, Printer, Download } from 'lucide-react';
import confetti from 'canvas-confetti';
import { jsPDF } from 'jspdf';
import {
  fetchDonations,
  fetchNextReceiptNumber,
  createDonation,
  updateDonation,
  deleteDonation,
} from '../services/donationService';
import { formatCurrency } from '../utils/format';
import { fetchSettings } from '../services/reportService';

const emptyForm = { name: '', phone: '', village: '', amount: '', mode: 'Cash', receiver: '', notes: '' };

const Donations = () => {
  const [view, setView] = useState('list');
  const [donations, setDonations] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [selected, setSelected] = useState(null);
  const [previewReceipt, setPreviewReceipt] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [settings, setSettings] = useState(null);

  const loadDonations = useCallback(async () => {
    try {
      setError('');
      const data = await fetchDonations();
      setDonations(data);
    } catch (err) {
      setError(err.message || 'Failed to load donations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDonations();
  }, [loadDonations]);

  useEffect(() => {
    fetchSettings().then(setSettings).catch(() => {});
  }, []);

  useEffect(() => {
    if (view === 'add') {
      fetchNextReceiptNumber()
        .then(setPreviewReceipt)
        .catch(() => setPreviewReceipt('REC-2026-001'));
    }
  }, [view]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (view === 'edit' && selected) {
        await updateDonation(selected.id, formData);
        setView('list');
        setSelected(null);
        setFormData(emptyForm);
      } else {
        await createDonation(formData);
        confetti({
          particleCount: 200,
          spread: 90,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#FFD700', '#F3E5AB'],
        });
        setView('success');
        setTimeout(() => {
          setView('list');
          setFormData(emptyForm);
        }, 2800);
      }
      await loadDonations();
    } catch (err) {
      setError(err.message || 'Failed to save donation');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected || !window.confirm('Delete this donation?')) return;
    setSaving(true);
    try {
      await deleteDonation(selected.id);
      setSelected(null);
      setView('list');
      await loadDonations();
    } catch (err) {
      setError(err.message || 'Failed to delete donation');
    } finally {
      setSaving(false);
    }
  };

  const openEdit = (item) => {
    setSelected(item);
    setFormData({
      name: item.name,
      phone: item.phone,
      village: item.village,
      amount: String(item.amount),
      mode: item.mode,
      receiver: item.receiver,
      notes: item.notes,
    });
    setPreviewReceipt(item.receiptNumber);
    setView('edit');
  };

  const printReceipt = () => {
    window.print();
  };

  const downloadReceipt = async () => {
    const document = new jsPDF({ unit: 'mm', format: 'a4' });
    const configuredCommitteeName = settings?.committee_name || '';
    const committeeName = /^[\x00-\x7F]*$/.test(configuredCommitteeName)
      ? configuredCommitteeName
      : 'Sri Vighneswara Utsava Committee';
    const festivalYear = settings?.festival_year || new Date().getFullYear();
    let y = 22;
    let headerX = 20;

    try {
      const logoResponse = await fetch(settings?.committee_logo || '/logo.png');
      const logoBlob = await logoResponse.blob();
      const logoData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(logoBlob);
      });
      document.addImage(logoData, 'PNG', 20, 16, 16, 16);
      headerX = 42;
    } catch {
      // Keep the receipt downloadable when the optional logo is unavailable.
    }

    document.setDrawColor(181, 139, 34);
    document.setLineWidth(0.6);
    document.rect(12, 12, 186, 273);
    document.setFont('helvetica', 'bold');
    document.setFontSize(18);
    document.text(committeeName, headerX, y);
    document.setFont('helvetica', 'normal');
    document.setFontSize(11);
    document.text(`Donation Receipt | Festival ${festivalYear}`, headerX, y + 8);
    document.setFont('helvetica', 'bold');
    document.setFontSize(13);
    document.text(selected.receiptNumber || 'Donation Receipt', 178, y + 8, { align: 'right' });
    document.line(20, y + 15, 190, y + 15);

    y += 30;
    const rows = [
      ['Received from', selected.name],
      ['Date', selected.date],
      ['Amount', `Rs. ${formatCurrency(selected.amount)}`],
      ['Payment mode', selected.mode],
      ...(selected.phone ? [['Phone', selected.phone]] : []),
      ...(selected.village ? [['Village / Area', selected.village]] : []),
      ...(selected.receiver ? [['Received by', selected.receiver]] : []),
    ];

    document.setFontSize(11);
    rows.forEach(([label, value]) => {
      document.setFont('helvetica', 'normal');
      document.setTextColor(90, 90, 90);
      document.text(label, 20, y);
      document.setFont('helvetica', 'bold');
      document.setTextColor(17, 17, 17);
      document.text(String(value), 72, y);
      y += 9;
    });

    if (selected.notes) {
      y += 5;
      document.setFont('helvetica', 'normal');
      document.setTextColor(90, 90, 90);
      document.text(`Notes: ${selected.notes}`, 20, y, { maxWidth: 170 });
    }

    document.setTextColor(90, 90, 90);
    document.text('Thank you for your contribution.', 105, 265, { align: 'center' });
    document.save(`${selected.receiptNumber || 'donation-receipt'}.pdf`);
  };

  const filtered = donations.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.receiptNumber?.toLowerCase().includes(search.toLowerCase())
  );

  if (view === 'success') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in text-center p-6">
        <div style={{
          width: 88, height: 88, borderRadius: '50%',
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 24,
          boxShadow: '0 0 40px rgba(16,185,129,0.2)',
        }}>
          <CheckCircle2 size={44} color="#34D399" />
        </div>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: 8 }}>Recorded!</h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem' }}>Donation saved successfully. 🙏</p>
      </div>
    );
  }

  if (view === 'detail' && selected) {
    return (
      <div className="animate-slide-up pb-10">
        <div className="flex items-center mb-8 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
          <button onClick={() => { setView('list'); setSelected(null); }} className="p-2 text-secondary hover:text-white mr-2 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h2 className="text-xl font-bold tracking-tight">Donation Details</h2>
        </div>
        <div className="glass-card p-6 rounded-[24px] mb-6">
          <p className="text-xs text-tertiary uppercase tracking-widest mb-1">{selected.receiptNumber}</p>
          <h3 className="text-2xl font-bold text-white mb-1">{selected.name}</h3>
          <p className="text-3xl font-bold" style={{ color: '#34D399' }}>₹{formatCurrency(selected.amount)}</p>
          <p className="text-sm text-secondary mt-4">{selected.date} • {selected.mode}</p>
          {selected.phone && <p className="text-sm text-secondary mt-1">📞 {selected.phone}</p>}
          {selected.village && <p className="text-sm text-secondary mt-1">📍 {selected.village}</p>}
          {selected.receiver && <p className="text-sm text-secondary mt-1">Received by: {selected.receiver}</p>}
          {selected.notes && <p className="text-sm text-secondary mt-2">{selected.notes}</p>}
        </div>
        {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}
        <div className="flex gap-3 flex-wrap">
          <button onClick={printReceipt} className="glass-card flex-1 min-w-[140px] py-4 text-base flex items-center justify-center gap-2 text-gold">
            <Printer size={18} /> Print Receipt
          </button>
          <button onClick={downloadReceipt} className="glass-card flex-1 min-w-[140px] py-4 text-base flex items-center justify-center gap-2 text-gold">
            <Download size={18} /> Download PDF
          </button>
          <button onClick={() => openEdit(selected)} className="glass-button glass-button-primary flex-1 min-w-[140px] py-4 text-base flex items-center justify-center gap-2">
            <Pencil size={18} /> Edit
          </button>
          <button onClick={handleDelete} disabled={saving} className="glass-card flex-1 py-4 text-base flex items-center justify-center gap-2 text-red-400">
            <Trash2 size={18} /> Delete
          </button>
        </div>
        <div className="print-receipt" aria-hidden="true">
          <div className="print-receipt-header">
            <img src={settings?.committee_logo || '/logo.png'} alt="" />
            <div>
              <h1>{settings?.committee_name || 'Sri Vighneswara Utsava Committee'}</h1>
              <p>Donation Receipt | Festival {settings?.festival_year || new Date().getFullYear()}</p>
            </div>
          </div>
          <div className="print-receipt-number">{selected.receiptNumber || 'Donation Receipt'}</div>
          <div className="print-receipt-grid">
            <span>Received from</span><strong>{selected.name}</strong>
            <span>Date</span><strong>{selected.date}</strong>
            <span>Amount</span><strong>Rs. {formatCurrency(selected.amount)}</strong>
            <span>Payment mode</span><strong>{selected.mode}</strong>
            {selected.phone && <><span>Phone</span><strong>{selected.phone}</strong></>}
            {selected.village && <><span>Village / Area</span><strong>{selected.village}</strong></>}
            {selected.receiver && <><span>Received by</span><strong>{selected.receiver}</strong></>}
          </div>
          {selected.notes && <p className="print-receipt-notes">Notes: {selected.notes}</p>}
          <p className="print-receipt-thanks">Thank you for your contribution.</p>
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
          <h2 className="text-xl font-bold tracking-tight">{view === 'edit' ? 'Edit Donation' : 'New Donation'}</h2>
          <span style={{
            marginLeft: 'auto', fontSize: '0.7rem', fontWeight: 600,
            color: 'rgba(212,175,55,0.7)', letterSpacing: '1px',
          }}>{previewReceipt}</span>
        </div>

        {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}

        <form onSubmit={handleSave} className="flex flex-col gap-6">
          <div className="glass-card p-1 flex flex-col rounded-[24px]">
            <input type="text" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base border-b border-white border-opacity-5"
              required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Donor Name *" />
            <input type="tel" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base border-b border-white border-opacity-5"
              value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="Phone Number" />
            <input type="text" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base"
              value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} placeholder="Village / Area" />
          </div>

          <div className="glass-card p-1 rounded-[24px]">
            <div className="p-4 flex items-center gap-4">
              <span className="text-2xl text-secondary">₹</span>
              <input type="number" className="w-full bg-transparent border-none text-white text-3xl font-bold focus:outline-none"
                required min="1" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} placeholder="0" />
            </div>
          </div>

          <div>
            <label className="block text-secondary text-xs uppercase tracking-wide font-semibold ml-4 mb-3">Payment Mode</label>
            <div className="grid grid-cols-3 gap-3">
              {['Cash', 'UPI', 'Bank'].map(mode => (
                <button type="button" key={mode}
                  onClick={() => setFormData({...formData, mode})}
                  className={`py-3 px-2 rounded-2xl border text-sm font-medium transition-all ${
                    formData.mode === mode
                      ? 'text-black border-none shadow-[0_4px_14px_rgba(212,175,55,0.4)]'
                      : 'glass-card text-secondary border-transparent'
                  }`}
                  style={formData.mode === mode ? {
                    background: 'linear-gradient(135deg, #F3E5AB, #D4AF37, #AA8C2C)',
                  } : {}}
                >{mode}</button>
              ))}
            </div>
          </div>

          <div className="glass-card p-1 flex flex-col rounded-[24px]">
            <input type="text" className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base border-b border-white border-opacity-5"
              required value={formData.receiver} onChange={e => setFormData({...formData, receiver: e.target.value})} placeholder="Received By *" />
            <textarea className="w-full bg-transparent border-none text-white p-4 focus:outline-none text-base resize-none" rows="2"
              value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} placeholder="Notes (optional)" />
          </div>

          <div className="mt-2 mb-10">
            <button type="submit" disabled={saving} className="glass-button glass-button-primary w-full py-4 text-base">
              {saving ? 'Saving...' : '🙏 \u00a0 Save Donation'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8 stagger-1 sticky top-0 bg-[#0A0204] bg-opacity-80 backdrop-blur-xl py-4 z-20">
        <h2 className="text-3xl font-bold tracking-tight">Donations</h2>
        <button onClick={() => setView('add')} className="w-10 h-10 rounded-full glass-card flex items-center justify-center active:scale-95 transition-transform"
          style={{ color: '#D4AF37' }}>
          <Plus size={20} />
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>Loading donations...</p>
        </div>
      ) : error && donations.length === 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center' }}>
          <p style={{ color: '#F87171' }}>{error}</p>
          <button onClick={loadDonations} className="glass-button glass-button-primary px-6 py-2 text-sm">Retry</button>
        </div>
      ) : donations.length === 0 ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '60px 20px', gap: 12, textAlign: 'center',
        }}>
          <span style={{ fontSize: '3rem' }}>🙏</span>
          <p style={{ fontWeight: 600, color: 'rgba(255,255,255,0.5)' }}>No donations yet</p>
          <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.25)' }}>
            Tap the <strong>+</strong> button to record a donation
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 stagger-2">
            <div className="relative">
              <input type="text" className="glass-input pl-11 rounded-2xl" placeholder="Search donors..."
                value={search} onChange={e => setSearch(e.target.value)} />
              <svg className="w-5 h-5 absolute left-4 top-4 text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          <h3 className="text-xs font-semibold text-tertiary uppercase tracking-widest mb-3 ml-2 stagger-3">
            All Donations ({filtered.length})
          </h3>

          <div className="glass-card rounded-[24px] p-2 flex flex-col gap-1 stagger-3 mb-8">
            {filtered.map((item, idx) => (
              <button key={item.id} onClick={() => { setSelected(item); setView('detail'); }}
                className={`p-4 flex justify-between items-center text-left w-full ${idx !== filtered.length - 1 ? 'border-b border-white border-opacity-5' : ''}`}>
                <div className="flex-1">
                  <h3 className="font-semibold text-base text-white">{item.name}</h3>
                  <p className="text-xs text-secondary mt-1">{item.date} • {item.receiptNumber}</p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div>
                    <h3 className="font-semibold text-base" style={{ color: '#34D399' }}>+₹{formatCurrency(item.amount)}</h3>
                    <p className="text-[10px] text-tertiary uppercase tracking-widest mt-1">{item.mode}</p>
                  </div>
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

export default Donations;
