import React, { useState, useEffect } from 'react';
import {
  Lock,
  LogOut,
  CheckCircle2,
  XCircle,
  Trash2,
  MessageCircle,
  Calendar,
  RefreshCw,
  ArrowLeft,
  Clock,
  Phone,
} from 'lucide-react';
import { supabase } from './supabaseClient';
import { SALON_DATA } from './salonData';

export default function AdminPortal({ onExit }) {
  const [pinInput, setPinInput] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('salon_admin_auth') === 'true'
  );
  const [authError, setAuthError] = useState('');

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('ALL'); // ALL | confirmed | waitlist | completed | cancelled
  const [filterDate, setFilterDate] = useState('');

  const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '2026';

  const handleLogin = (e) => {
    e.preventDefault();
    if (pinInput === String(ADMIN_PIN)) {
      sessionStorage.setItem('salon_admin_auth', 'true');
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Incorrect PIN. Please try again.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('salon_admin_auth');
    setIsAuthenticated(false);
    setPinInput('');
  };

  const fetchAppointments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .order('booking_date', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setAppointments(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchAppointments();
    }
  }, [isAuthenticated]);

  const updateStatus = async (id, newStatus) => {
    const { error } = await supabase
      .from('appointments')
      .update({ status: newStatus })
      .eq('id', id);

    if (!error) {
      setAppointments((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
    }
  };

  const deleteRow = async (id) => {
    if (!window.confirm('Permanently delete this record?')) return;
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (!error) {
      setAppointments((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const getWhatsAppReplyLink = (appt) => {
    const cleanPhone = appt.client_phone.replace(/[^0-9]/g, '');
    const msg =
      appt.status === 'waitlist'
        ? `Hello ${appt.client_name}, a chair just opened up at ${SALON_DATA.brand.name} for your ${appt.service_name} on ${appt.booking_date} with ${appt.stylist_name}. Would you like us to lock it in for you?`
        : `Hello ${appt.client_name}, confirming your appointment at ${SALON_DATA.brand.name} for ${appt.service_name} with ${appt.stylist_name} on ${appt.booking_date} at ${appt.booking_time}. We look forward to welcoming you!`;

    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  // --- LOCK SCREEN VIEW ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#181615] text-[#F6F2EC] flex flex-col items-center justify-center px-6 font-sans">
        <div className="w-full max-w-md border border-white/10 bg-[#1F1C1A] p-8 md:p-12 shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] flex items-center justify-center mb-6">
            <Lock className="w-5 h-5" />
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37]">
            {SALON_DATA.brand.name}
          </p>
          <h1 className="text-3xl font-serif mt-1 mb-2">Reception Concierge</h1>
          <p className="text-xs text-neutral-400 mb-8 leading-relaxed">
            Enter your staff access PIN to view live chair schedules, manage waitlists, or release cancelled time slots.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              placeholder="Enter Staff PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              autoFocus
              className="w-full bg-[#141210] border border-white/15 px-4 py-3.5 text-center text-xl tracking-[0.5em] text-white focus:outline-none focus:border-[#D4AF37]"
            />

            {authError && <p className="text-xs text-red-400 text-center">{authError}</p>}

            <button
              type="submit"
              className="w-full py-3.5 bg-[#D4AF37] text-[#181615] font-medium text-xs uppercase tracking-[0.25em] hover:bg-[#e3c152] transition-colors cursor-pointer"
            >
              Unlock Schedule
            </button>
          </form>

          <button
            onClick={onExit}
            className="mt-6 w-full flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] text-neutral-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Public Website
          </button>
        </div>
      </div>
    );
  }

  // --- FILTERED SCHEDULE ---
  const filtered = appointments.filter((item) => {
    const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
    const matchesDate = !filterDate || item.booking_date === filterDate;
    return matchesStatus && matchesDate;
  });

  const confirmedCount = appointments.filter((a) => a.status === 'confirmed').length;
  const waitlistCount = appointments.filter((a) => a.status === 'waitlist').length;

  return (
    <div className="min-h-screen bg-[#F6F2EC] text-[#181615] font-sans">
      {/* Top Admin Header */}
      <header className="bg-[#181615] text-[#F6F2EC] px-6 md:px-14 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#D4AF37]">
            {SALON_DATA.brand.name} · Front Desk
          </p>
          <h1 className="text-2xl md:text-3xl font-serif mt-0.5">Appointment Ledger</h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchAppointments}
            className="px-4 py-2 border border-white/20 text-xs uppercase tracking-[0.2em] hover:bg-white/10 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button
            onClick={onExit}
            className="px-4 py-2 border border-white/20 text-xs uppercase tracking-[0.2em] hover:bg-white/10 transition-colors cursor-pointer"
          >
            Live Site
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-[#D4AF37] text-[#181615] font-medium text-xs uppercase tracking-[0.2em] flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Lock
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 md:px-14 py-10">
        {/* Quick Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#EDE7DE] p-5 border border-black/10">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#7A7269]">Active Bookings</p>
            <p className="text-3xl font-serif mt-1">{confirmedCount}</p>
          </div>
          <div className="bg-[#EDE7DE] p-5 border border-black/10">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#9C7A2B]">Priority Waitlist</p>
            <p className="text-3xl font-serif mt-1 text-[#9C7A2B]">{waitlistCount}</p>
          </div>
          <div className="bg-[#EDE7DE] p-5 border border-black/10 col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.25em] text-[#7A7269] mb-1">
                Filter by Date
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="bg-[#F6F2EC] border border-black/15 px-3 py-1.5 text-xs focus:outline-none focus:border-[#9C7A2B]"
                />
                {filterDate && (
                  <button
                    onClick={() => setFilterDate('')}
                    className="text-[11px] underline text-[#7A7269] hover:text-black cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-3 mb-6">
          {['ALL', 'confirmed', 'waitlist', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 text-xs uppercase tracking-[0.2em] border transition-colors cursor-pointer ${
                filterStatus === status
                  ? 'bg-[#181615] text-[#F6F2EC] border-[#181615]'
                  : 'bg-[#EDE7DE] text-[#5A534C] border-black/10 hover:border-black/30'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Appointments List */}
        {filtered.length === 0 ? (
          <div className="bg-[#EDE7DE] border border-black/10 p-16 text-center">
            <p className="font-serif text-2xl italic text-[#5A534C]">
              No appointments found for this filter.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((appt) => (
              <div
                key={appt.id}
                className="bg-white/80 border border-black/10 p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-xs"
              >
                {/* Client & Service Info */}
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`text-[10px] uppercase tracking-[0.2em] px-2.5 py-0.5 font-medium ${
                        appt.status === 'confirmed'
                          ? 'bg-emerald-900/10 text-emerald-900'
                          : appt.status === 'waitlist'
                          ? 'bg-amber-700/15 text-amber-900'
                          : appt.status === 'completed'
                          ? 'bg-neutral-200 text-neutral-700'
                          : 'bg-red-900/10 text-red-800 line-through'
                      }`}
                    >
                      {appt.status}
                    </span>
                    <h3 className="text-xl font-serif font-medium">{appt.client_name}</h3>
                    <span className="text-xs text-[#6B635B] flex items-center gap-1">
                      <Phone className="w-3 h-3 text-[#9C7A2B]" /> {appt.client_phone}
                    </span>
                  </div>

                  <p className="text-sm text-[#181615]">
                    <strong>{appt.service_name}</strong> · with{' '}
                    <span className="text-[#9C7A2B] font-medium">{appt.stylist_name}</span>
                  </p>

                  <div className="flex items-center gap-4 text-xs text-[#6B635B] pt-0.5">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#9C7A2B]" /> {appt.booking_date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#9C7A2B]" /> {appt.booking_time}
                    </span>
                  </div>
                </div>

                {/* Reception Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={getWhatsAppReplyLink(appt)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-[#1F6E43] text-white hover:bg-[#185634] text-[11px] uppercase tracking-[0.15em] flex items-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                  </a>

                  {appt.status !== 'completed' && (
                    <button
                      onClick={() => updateStatus(appt.id, 'completed')}
                      className="px-3.5 py-2 border border-black/15 bg-[#F6F2EC] hover:bg-[#181615] hover:text-white text-[11px] uppercase tracking-[0.15em] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Complete
                    </button>
                  )}

                  {appt.status !== 'cancelled' && (
                    <button
                      onClick={() => updateStatus(appt.id, 'cancelled')}
                      title="Cancelling frees up this time slot on the public site"
                      className="px-3.5 py-2 border border-red-900/20 text-red-900 hover:bg-red-900 hover:text-white text-[11px] uppercase tracking-[0.15em] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel & Free Slot
                    </button>
                  )}

                  <button
                    onClick={() => deleteRow(appt.id)}
                    title="Delete record"
                    className="p-2 text-neutral-400 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}