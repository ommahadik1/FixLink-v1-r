import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { Modal } from 'bootstrap';

// ─── helpers ────────────────────────────────────────────────────────────────
const fmtDate = (dt) =>
  dt ? new Date(dt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const FixedBadge = () => (
  <span style={{
    display: 'inline-block', padding: '3px 10px', borderRadius: 12,
    fontSize: 11, fontWeight: 700, background: '#22c55e', color: '#fff',
  }}>Fixed</span>
);

const btnStyle = (bg) => ({
  background: bg, border: 'none', borderRadius: 6, color: '#fff',
  width: 30, height: 30, display: 'inline-flex', alignItems: 'center',
  justifyContent: 'center', cursor: 'pointer', fontSize: 13, flexShrink: 0,
});

// ─── shared styles ───────────────────────────────────────────────────────────
const outlineBtn = {
  display: 'inline-flex', alignItems: 'center',
  border: '1px solid rgba(255,255,255,0.55)',
  color: '#fff', borderRadius: 7, padding: '6px 14px',
  fontSize: 13, textDecoration: 'none', gap: 4,
};

// ═════════════════════════════════════════════════════════════════════════════
export default function History() {
  const [tickets, setTickets]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [selectedTicket, setSelected] = useState(null);

  const modalRef   = useRef(null);
  const bsModalRef = useRef(null);

  useEffect(() => {
    if (modalRef.current) bsModalRef.current = new Modal(modalRef.current);
  }, []);

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => fetchHistory(), 400);
    return () => clearTimeout(t);
  }, [search]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const qs = search ? `?search=${encodeURIComponent(search)}` : '';
      const res = await api.get(`/admin/history${qs}`);
      if (res.data.success) setTickets(res.data.tickets);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const viewTicket = async (ticketId) => {
    try {
      const res = await api.get(`/admin/ticket/${ticketId}`);
      if (res.data.success) {
        setSelected(res.data.ticket);
        bsModalRef.current?.show();
      }
    } catch { alert('Failed to load ticket details'); }
  };

  const deleteTicket = async (ticketId) => {
    if (!window.confirm('Delete this ticket permanently?')) return;
    try {
      // Use POST (backend accepts both POST and DELETE)
      const res = await api.post(`/admin/tickets/${ticketId}/delete`);
      if (res.data.success) fetchHistory();
      else alert(res.data.error || 'Failed to delete');
    } catch (e) {
      console.error(e);
      alert('An error occurred while deleting the ticket.');
    }
  };

  const closeModal = () => { bsModalRef.current?.hide(); setSelected(null); };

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
                <i className="bi bi-clock-history" /> History
              </h1>
              <p style={{ margin: '4px 0 0', opacity: 0.75, fontSize: 13 }}>Past Fixed Maintenance Tickets</p>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Link to="/admin" style={outlineBtn}>
                <i className="bi bi-speedometer2 me-1" /> Dashboard
              </Link>
              <Link to="/admin/map" style={outlineBtn}>
                <i className="bi bi-map me-1" /> Status Map
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 24, paddingBottom: 40 }}>

        {/* ── Search bar ───────────────────────────────────────────────────── */}
        <div style={{
          background: '#fff', borderRadius: 10,
          boxShadow: '0 1px 8px rgba(0,0,0,0.07)',
          padding: '16px 20px', marginBottom: 20,
        }}>
          <p style={{ fontSize: 12, color: '#888', margin: '0 0 8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.4 }}>
            Live Search by Name, PRN, or Email
          </p>
          <div style={{ position: 'relative' }}>
            <i className="bi bi-search" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#aaa', fontSize: 14 }} />
            <input
              type="text"
              placeholder="Start typing to filter records instantly..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', paddingLeft: 36, paddingRight: 12,
                height: 38, border: '1px solid #e5e7eb', borderRadius: 8,
                fontSize: 13, outline: 'none', color: '#444',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* ── Fixed Tickets section ─────────────────────────────────────────── */}
        <div style={{
          background: '#fff', borderRadius: 10,
          boxShadow: '0 1px 8px rgba(0,0,0,0.07)', overflow: 'hidden',
        }}>
          {/* Section header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '10px 16px', borderLeft: '4px solid #22c55e',
          }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#333', fontSize: 14 }}>
              <i className="bi bi-check-circle-fill" style={{ color: '#22c55e' }} />
              Fixed Tickets
            </span>
            <span style={{
              background: '#22c55e', color: '#fff',
              width: 24, height: 24, borderRadius: '50%',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 11, fontWeight: 700,
            }}>{tickets.length}</span>
          </div>

          {/* Table */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>
              <div className="spinner-border spinner-border-sm text-success" role="status" />
              <p style={{ marginTop: 8, fontSize: 13 }}>Loading records…</p>
            </div>
          ) : tickets.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: '#bbb', fontSize: 13 }}>
              <i className="bi bi-inbox" style={{ fontSize: 28, display: 'block', marginBottom: 8 }} />
              No fixed tickets found{search ? ` for "${search}"` : ''}
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #f0f0f0', color: '#888', textAlign: 'left' }}>
                    {['ID', 'Reporter', 'Room', 'Issue', 'Status', 'Fixed Date', 'Actions'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', fontWeight: 600, whiteSpace: 'nowrap', fontSize: 12 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tickets.map(t => (
                    <tr key={t.id} style={{ borderBottom: '1px solid #f5f5f5' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}
                    >
                      {/* ID */}
                      <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                        <span style={{ color: '#1a56bb', fontWeight: 700, fontSize: 14 }}>#{t.id}</span>
                      </td>
                      {/* Reporter */}
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ fontWeight: 600 }}>{t.reporter_name}</div>
                        <div style={{ fontSize: 11, color: '#999' }}>PRN: {t.prn}</div>
                      </td>
                      {/* Room */}
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ fontWeight: 600 }}>{t.room_number || `Room ${t.room_id}`}</div>
                        <div style={{ fontSize: 11, color: '#999' }}>{t.floor_name || ''}</div>
                      </td>
                      {/* Issue */}
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ fontWeight: 600, textTransform: 'capitalize', color: '#1a56bb' }}>{t.issue_type}</div>
                        <div style={{ fontSize: 11, color: '#999', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {t.description}
                        </div>
                      </td>
                      {/* Status */}
                      <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                        <FixedBadge />
                      </td>
                      {/* Fixed Date */}
                      <td style={{ padding: '10px 14px', whiteSpace: 'nowrap', color: '#888', fontSize: 12 }}>
                        {fmtDate(t.fixed_at)}
                      </td>
                      {/* Actions */}
                      <td style={{ padding: '10px 14px' }}>
                        <div style={{ display: 'flex', gap: 5 }}>
                          <button title="View Details" onClick={() => viewTicket(t.id)} style={btnStyle('#0e9f84')}>
                            <i className="bi bi-eye" />
                          </button>
                          <button title="Delete Ticket" onClick={() => deleteTicket(t.id)} style={btnStyle('#e53935')}>
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Ticket Detail Modal ──────────────────────────────────────────── */}
      <div className="modal fade" id="historyTicketModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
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
                        <label style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: 600, display: 'block' }}>{lbl}</label>
                        <p className="mb-0">{val}</p>
                      </div>
                    ))}
                  </div>
                  <div className="col-md-6">
                    {[
                      ['Issue Type', <span style={{ textTransform: 'capitalize' }}>{selectedTicket.issue_type}</span>],
                      ['Fixed On',   fmtDate(selectedTicket.fixed_at)],
                      ['Created',    fmtDate(selectedTicket.created_at)],
                    ].map(([lbl, val]) => (
                      <div key={lbl} className="mb-3">
                        <label style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: 600, display: 'block' }}>{lbl}</label>
                        <p className="mb-0">{val}</p>
                      </div>
                    ))}
                  </div>
                  <div className="col-12">
                    <label style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: 600, display: 'block' }}>Description</label>
                    <p style={{ background: '#f8f9fa', padding: 12, borderRadius: 8, fontSize: 14 }}>{selectedTicket.description}</p>
                  </div>
                  {selectedTicket.image_filename && (
                    <div className="col-12">
                      <label style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', fontWeight: 600, display: 'block' }}>Attached Image</label>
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
              <button className="btn btn-secondary btn-sm" onClick={closeModal}>Close</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
