import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useSearchParams } from 'react-router-dom';
import { Modal } from 'bootstrap';

// ─── helpers ────────────────────────────────────────────────────────────────
const fmtDate = (dt) =>
  new Date(dt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

const StatusBadge = ({ status }) => {
  const map = {
    open:        { label: 'Open',        bg: '#e53935', color: '#fff' },
    'in-progress':{ label: 'In-Progress', bg: '#f59e0b', color: '#fff' },
    fixed:       { label: 'Fixed',       bg: '#22c55e', color: '#fff' },
  };
  const s = map[status] || { label: status, bg: '#adb5bd', color: '#fff' };
  return (
    <span style={{
      display: 'inline-block',
      padding: '3px 10px',
      borderRadius: 12,
      fontSize: 11,
      fontWeight: 700,
      background: s.bg,
      color: s.color,
      letterSpacing: 0.3,
    }}>
      {s.label}
    </span>
  );
};

// ─── Ticket Table ────────────────────────────────────────────────────────────
const TicketTable = ({ tickets, onView, onUpdateStatus, onDelete }) => (
  <div style={{ overflowX: 'auto' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
      <thead>
        <tr style={{ borderBottom: '2px solid #f0f0f0', color: '#888', textAlign: 'left' }}>
          {['ID', 'Reporter', 'Room', 'Issue', 'Status', 'Date', 'Actions'].map(h => (
            <th key={h} style={{ padding: '10px 12px', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tickets.map(t => (
          <tr key={t.id} style={{ borderBottom: '1px solid #f5f5f5' }}
            onMouseEnter={e => e.currentTarget.style.background='#fafafa'}
            onMouseLeave={e => e.currentTarget.style.background=''}
          >
            {/* ID */}
            <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
              <span style={{ color: '#1a56bb', fontWeight: 700, fontSize: 14 }}>#{t.id}</span>
            </td>
            {/* Reporter */}
            <td style={{ padding: '10px 12px' }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{t.reporter_name}</div>
              <div style={{ fontSize: 11, color: '#999' }}>PRN: {t.prn}</div>
            </td>
            {/* Room */}
            <td style={{ padding: '10px 12px' }}>
              <div style={{ fontWeight: 600 }}>{t.room?.number || t.room_number || `Room ${t.room_id}`}</div>
              <div style={{ fontSize: 11, color: '#999' }}>{t.room?.floor?.name || t.floor_name || ''}</div>
            </td>
            {/* Issue */}
            <td style={{ padding: '10px 12px' }}>
              <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{t.issue_type}</div>
              <div style={{ fontSize: 11, color: '#999', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {t.description}
              </div>
            </td>
            {/* Status */}
            <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
              <StatusBadge status={t.status} />
            </td>
            {/* Date */}
            <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', color: '#888', fontSize: 12 }}>
              {fmtDate(t.created_at)}
            </td>
            {/* Actions */}
            <td style={{ padding: '10px 12px' }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {/* View */}
                <button title="View Details"
                  onClick={() => onView(t.id)}
                  style={btnStyle('#0e9f84')}>
                  <i className="bi bi-eye" />
                </button>
                {/* Mark In-Progress */}
                {t.status === 'open' && (
                  <button title="Mark In Progress"
                    onClick={() => onUpdateStatus(t.id, 'in-progress')}
                    style={btnStyle('#f59e0b')}>
                    <i className="bi bi-arrow-repeat" />
                  </button>
                )}
                {/* Mark Fixed */}
                {t.status !== 'fixed' && (
                  <button title="Mark Fixed"
                    onClick={() => onUpdateStatus(t.id, 'fixed')}
                    style={btnStyle('#1a56bb')}>
                    <i className="bi bi-check-lg" />
                  </button>
                )}
                {/* Delete */}
                <button title="Delete Ticket"
                  onClick={() => onDelete(t.id)}
                  style={btnStyle('#e53935')}>
                  <i className="bi bi-trash" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const btnStyle = (bg) => ({
  background: bg,
  border: 'none',
  borderRadius: 6,
  color: '#fff',
  width: 30,
  height: 30,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  fontSize: 13,
  flexShrink: 0,
});

// ─── Section header (Open / In Progress / Fixed) ─────────────────────────────
const SectionHeader = ({ icon, label, count, accent, isOpen, onToggle }) => (
  <div
    onClick={onToggle}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '10px 16px',
      background: '#fff',
      borderLeft: `4px solid ${accent}`,
      borderRadius: '8px 8px 0 0',
      cursor: 'pointer',
      borderBottom: isOpen ? 'none' : '1px solid #f0f0f0',
      userSelect: 'none',
    }}
  >
    <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#333', fontSize: 14 }}>
      <i className={icon} style={{ color: accent }} />
      {label}
    </span>
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span style={{
        background: accent, color: '#fff',
        width: 24, height: 24, borderRadius: '50%',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 11, fontWeight: 700,
      }}>{count}</span>
      <i className={`bi bi-chevron-${isOpen ? 'up' : 'down'}`} style={{ fontSize: 12, color: '#aaa' }} />
    </div>
  </div>
);

// ═════════════════════════════════════════════════════════════════════════════
//  Main Dashboard
// ═════════════════════════════════════════════════════════════════════════════
export default function Dashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [dashboardData, setDashboardData]  = useState(null);
  const [loading, setLoading]              = useState(true);
  const [statusFilter, setStatusFilter]    = useState(searchParams.get('status') || 'all');
  const [floorFilter,  setFloorFilter]     = useState(searchParams.get('floor') || 'all');
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Section collapse state
  const [openSec,   setOpenSec]   = useState(true);
  const [progSec,   setProgSec]   = useState(true);
  const [fixedSec,  setFixedSec]  = useState(false);

  const modalRef   = useRef(null);
  const bsModalRef = useRef(null);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (floorFilter  !== 'all') params.append('floor',  floorFilter);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await api.get(`/admin/dashboard${qs}`);
      if (res.data.success) setDashboardData(res.data);
    } catch (e) {
      console.error('Failed to load dashboard:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, [statusFilter, floorFilter]);

  useEffect(() => {
    if (modalRef.current) bsModalRef.current = new Modal(modalRef.current);
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ status: statusFilter, floor: floorFilter });
  };

  const updateStatus = async (ticketId, newStatus) => {
    if (!window.confirm(`Mark this ticket as "${newStatus}"?`)) return;
    try {
      const res = await api.post(`/admin/tickets/${ticketId}/update-status`, { status: newStatus });
      if (res.data.success) fetchDashboard();
      else alert(res.data.error || 'Failed to update status');
    } catch { alert('An error occurred while updating the ticket'); }
  };

  const deleteTicket = async (ticketId) => {
    if (!window.confirm('Delete this ticket permanently?')) return;
    try {
      const res = await api.post(`/admin/tickets/${ticketId}/delete`);
      if (res.data.success) fetchDashboard();
      else alert(res.data.error || 'Failed to delete ticket');
    } catch { alert('An error occurred'); }
  };

  const viewTicket = async (ticketId) => {
    try {
      const res = await api.get(`/admin/ticket/${ticketId}`);
      if (res.data.success) {
        setSelectedTicket(res.data.ticket);
        bsModalRef.current?.show();
      }
    } catch { alert('Failed to load ticket details'); }
  };

  const closeModal = () => { bsModalRef.current?.hide(); setSelectedTicket(null); };

  if (loading && !dashboardData) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <div className="spinner-border text-primary" role="status" />
    </div>
  );

  const stats   = dashboardData?.stats   || { total: 0, open: 0, in_progress: 0, fixed: 0 };
  const floors  = dashboardData?.floors  || [];
  const tickets = dashboardData?.tickets || [];

  const openTickets     = tickets.filter(t => t.status === 'open');
  const progressTickets = tickets.filter(t => t.status === 'in-progress');
  const fixedTickets    = tickets.filter(t => t.status === 'fixed');

  // ── stat card config ──────────────────────────────────────────────────────
  const statCards = [
    { label: 'Total Tickets', value: stats.total,       icon: 'bi-clipboard-data', color: '#1a56bb', bg: '#eff6ff' },
    { label: 'Open',          value: stats.open,        icon: 'bi-exclamation-circle', color: '#e53935', bg: '#fff5f5' },
    { label: 'In Progress',   value: stats.in_progress, icon: 'bi-arrow-repeat',    color: '#f59e0b', bg: '#fffbeb' },
    { label: 'Fixed',         value: stats.fixed,       icon: 'bi-check-circle',    color: '#22c55e', bg: '#f0fdf4' },
  ];

  return (
    <>
      {/* ── Blue gradient header ─────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #0b4d8c 0%, #06316f 100%)',
        color: '#fff', padding: '24px 0 28px',
      }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <i className="bi bi-shield-check" /> Admin Dashboard
              </h1>
              <p style={{ margin: '4px 0 0', opacity: 0.75, fontSize: 13 }}>Vyas Building Maintenance Management</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/admin/map" style={outlineBtn}>
                <i className="bi bi-map me-1" /> Status Map
              </Link>
              <Link to="/admin/history" style={outlineBtn}>
                <i className="bi bi-clock-history me-1" /> History
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 24, paddingBottom: 40 }}>

        {/* ── Stat Cards ─────────────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
          {statCards.map(s => (
            <div key={s.label} style={{
              background: '#fff', borderRadius: 10,
              boxShadow: '0 1px 8px rgba(0,0,0,0.07)',
              padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 16,
            }}>
              <div style={{
                width: 48, height: 48, borderRadius: 10, background: s.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <i className={`bi ${s.icon}`} style={{ fontSize: 22, color: s.color }} />
              </div>
              <div>
                <div style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, color: '#1a1a2e' }}>{s.value}</div>
                <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Filters ────────────────────────────────────────────────────── */}
        <div style={{
          background: '#fff', borderRadius: 10,
          boxShadow: '0 1px 8px rgba(0,0,0,0.07)',
          padding: '18px 20px', marginBottom: 24,
        }}>
          <form onSubmit={handleFilterSubmit}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 160 }}>
                <label style={labelStyle}>Status</label>
                <select className="form-select form-select-sm" value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}>
                  <option value="all">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in-progress">In Progress</option>
                  <option value="fixed">Fixed</option>
                </select>
              </div>
              <div style={{ flex: 1, minWidth: 160 }}>
                <label style={labelStyle}>Floor</label>
                <select className="form-select form-select-sm" value={floorFilter}
                  onChange={e => setFloorFilter(e.target.value)}>
                  <option value="all">All Floors</option>
                  {floors.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </div>
              <button type="submit" style={{
                background: 'linear-gradient(135deg, #0b4d8c 0%, #06316f 100%)',
                color: '#fff', border: 'none', borderRadius: 8,
                padding: '7px 22px', fontWeight: 600, fontSize: 13, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6, height: 36,
              }}>
                <i className="bi bi-funnel" /> Apply Filters
              </button>
            </div>
          </form>
        </div>

        {/* ── Ticket Sections ─────────────────────────────────────────────── */}
        {[
          { tickets: openTickets,     label: 'Open Tickets',        accent: '#e53935', icon: 'bi bi-exclamation-circle-fill', state: openSec,  toggle: () => setOpenSec(p => !p) },
          { tickets: progressTickets, label: 'In Progress Tickets', accent: '#f59e0b', icon: 'bi bi-arrow-repeat',            state: progSec,  toggle: () => setProgSec(p => !p) },
          { tickets: fixedTickets,    label: 'Fixed Tickets',       accent: '#22c55e', icon: 'bi bi-check-circle-fill',       state: fixedSec, toggle: () => setFixedSec(p => !p) },
        ].map(section => (
          <div key={section.label} style={{
            background: '#fff', borderRadius: 10,
            boxShadow: '0 1px 8px rgba(0,0,0,0.07)', marginBottom: 20, overflow: 'hidden',
          }}>
            <SectionHeader
              icon={section.icon}
              label={section.label}
              count={section.tickets.length}
              accent={section.accent}
              isOpen={section.state}
              onToggle={section.toggle}
            />
            {section.state && (
              section.tickets.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: '#bbb', fontSize: 13 }}>
                  <i className="bi bi-inbox" style={{ fontSize: 28, display: 'block', marginBottom: 8 }} />
                  No tickets in this category
                </div>
              ) : (
                <TicketTable
                  tickets={section.tickets}
                  onView={viewTicket}
                  onUpdateStatus={updateStatus}
                  onDelete={deleteTicket}
                />
              )
            )}
          </div>
        ))}
      </div>

      {/* ── Ticket Detail Modal ─────────────────────────────────────────── */}
      <div className="modal fade" id="ticketModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header" style={{ background: 'linear-gradient(135deg, #0b4d8c, #06316f)', color: '#fff' }}>
              <h5 className="modal-title">
                <i className="bi bi-ticket-detailed me-2" />
                Ticket #{selectedTicket?.id} — Details
              </h5>
              <button type="button" className="btn-close btn-close-white" onClick={closeModal} />
            </div>
            <div className="modal-body">
              {selectedTicket ? (
                <div className="row g-3">
                  <div className="col-md-6">
                    {[
                      ['Reporter', `${selectedTicket.reporter_name} (PRN: ${selectedTicket.prn})`],
                      ['Email',    selectedTicket.reporter_email],
                      ['Room',     `${selectedTicket.room_number} – ${selectedTicket.floor_name}`],
                    ].map(([lbl, val]) => (
                      <div key={lbl} className="mb-3">
                        <label className="form-label fw-bold" style={{ fontSize: 12, color: '#888', textTransform: 'uppercase' }}>{lbl}</label>
                        <p className="mb-0">{val}</p>
                      </div>
                    ))}
                  </div>
                  <div className="col-md-6">
                    {[
                      ['Issue Type', <span style={{ textTransform: 'capitalize' }}>{selectedTicket.issue_type}</span>],
                      ['Status',     <StatusBadge status={selectedTicket.status} />],
                      ['Created',    fmtDate(selectedTicket.created_at)],
                    ].map(([lbl, val]) => (
                      <div key={lbl} className="mb-3">
                        <label className="form-label fw-bold" style={{ fontSize: 12, color: '#888', textTransform: 'uppercase' }}>{lbl}</label>
                        <p className="mb-0">{val}</p>
                      </div>
                    ))}
                  </div>
                  <div className="col-12">
                    <label className="form-label fw-bold" style={{ fontSize: 12, color: '#888', textTransform: 'uppercase' }}>Description</label>
                    <p style={{ background: '#f8f9fa', padding: 12, borderRadius: 8, fontSize: 14 }}>{selectedTicket.description}</p>
                  </div>
                  {selectedTicket.image_filename && (
                    <div className="col-12">
                      <label className="form-label fw-bold" style={{ fontSize: 12, color: '#888', textTransform: 'uppercase' }}>Attached Image</label>
                      <img src={`/uploads/${selectedTicket.image_filename}`} alt="Evidence"
                        className="img-fluid rounded" style={{ maxHeight: 300 }} />
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">Loading…</div>
              )}
            </div>
            <div className="modal-footer">
              {selectedTicket?.status !== 'fixed' && (
                <button className="btn btn-success btn-sm"
                  onClick={() => { updateStatus(selectedTicket.id, 'fixed'); closeModal(); }}>
                  <i className="bi bi-check-lg me-1" /> Mark Fixed
                </button>
              )}
              <button className="btn btn-secondary btn-sm" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ── shared tiny styles ────────────────────────────────────────────────────────
const outlineBtn = {
  display: 'inline-flex', alignItems: 'center',
  border: '1px solid rgba(255,255,255,0.55)',
  color: '#fff', borderRadius: 7, padding: '6px 14px',
  fontSize: 13, textDecoration: 'none', gap: 4,
  transition: 'background 0.2s',
};

const labelStyle = {
  display: 'block', fontSize: 12, color: '#666',
  fontWeight: 600, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.3,
};
