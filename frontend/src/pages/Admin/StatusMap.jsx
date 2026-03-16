import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';

// ─── Color palette (must match FloorMap.jsx) ─────────────────────────────────
const COLORS = {
  class:      '#1a56bb',
  lab:        '#0e9f84',
  washroom:   '#e53935',
  management: '#6c757d',
  faculty:    '#f97316',
  breakout:   '#0e9f84',
  unknown:    '#adb5bd',
  floor:      '#dde3ea',
  lift:       '#e91e8c',
};

const STATUS_DOT = {
  normal:       '#22c55e',
  issue:        '#e53935',
  'in-progress':'#f59e0b',
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
const SvgDefs = () => (
  <defs>
    <filter id="sm-glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
);

// Status dot overlaid on top-right of a room rect
const StatusDot = ({ x, y, w, status }) => {
  const color = STATUS_DOT[status] || STATUS_DOT.normal;
  return (
    <circle cx={x + w - 6} cy={y + 6} r={5}
      fill={color} stroke="#fff" strokeWidth={1.5} />
  );
};

// ─── Room rect with status dot ────────────────────────────────────────────────
const RoomRect = ({ x, y, w, h, label, type, status, onClick, isSelected }) => {
  const fill       = COLORS[type] || COLORS.unknown;
  const fontSize   = Math.min(w, h) < 35 ? 8 : w < 55 ? 9 : 11;
  const strokeColor = isSelected ? '#ffc107' : '#fff';
  const strokeWidth = isSelected ? 3 : 1.5;

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      <rect x={x} y={y} width={w} height={h} rx={3}
        fill={fill} stroke={strokeColor} strokeWidth={strokeWidth}
        style={isSelected ? { filter: 'drop-shadow(0 0 6px rgba(255,193,7,0.8))' } : {}} />
      <text x={x + w / 2} y={y + h / 2} textAnchor="middle" dominantBaseline="middle"
        fill="#fff" fontSize={fontSize} fontWeight={600}
        fontFamily="'Segoe UI', sans-serif" pointerEvents="none">
        {label}
      </text>
      <StatusDot x={x} y={y} w={w} status={status} />
    </g>
  );
};

// ─── Lift badge ───────────────────────────────────────────────────────────────
const LiftBadge = ({ x, y }) => (
  <g>
    <rect x={x} y={y} width={22} height={24} rx={4}
      fill={COLORS.lift} stroke="#fff" strokeWidth={1.5} />
    <text x={x + 11} y={y + 12} textAnchor="middle" dominantBaseline="middle"
      fill="#fff" fontSize={10} fontWeight={700}
      fontFamily="'Segoe UI', sans-serif" pointerEvents="none">L</text>
  </g>
);

const LSTRIDE = 28;
const LiftColumn = ({ x, yStart, count }) =>
  Array.from({ length: count }).map((_, i) => (
    <LiftBadge key={i} x={x} y={yStart + i * LSTRIDE} />
  ));

// ─── Detailed floor SVG (floors 1-5, 7) ───────────────────────────────────────
const DetailedFloorSvg = ({ level, rooms, selectedId, onSelect }) => {
  const d    = String(level);
  const fp   = (s) => `VY${d}${s}`;
  const find = (s) => rooms.find(r => r.number === fp(s)) || {};
  const LX   = 92;

  const R = ({ suffix, x, y, w, h, label, type }) => {
    const room    = find(suffix);
    const rtype   = type || room.room_type || 'unknown';
    const status  = room.status || 'normal';
    return (
      <RoomRect key={fp(suffix)}
        x={x} y={y} w={w} h={h}
        label={label || fp(suffix)}
        type={rtype} status={status}
        isSelected={room.id === selectedId}
        onClick={() => room.id && onSelect(room)}
      />
    );
  };

  return (
    <svg viewBox="0 0 700 850" width="100%" height="100%" style={{ display: 'block' }}>
      <SvgDefs />
      <polygon points="90,30 400,30 660,230 660,810 90,810"
        fill={COLORS.floor} stroke="#b0bec5" strokeWidth="2" />

      <LiftColumn x={LX} yStart={50}  count={3} />
      <LiftColumn x={LX} yStart={355} count={2} />
      <LiftColumn x={LX} yStart={635} count={3} />

      <R suffix="01" x={115} y={50}  w={120} h={105} />
      <R suffix="02" x={115} y={170} w={120} h={105} />
      <R suffix="03" x={115} y={385} w={120} h={120} />
      <R suffix="04" x={115} y={520} w={120} h={120} />

      <R suffix="24" x={250} y={50}  w={140} h={145} type="class" />
      <R suffix="22" x={405} y={130} w={100} h={80}  type="lab"   />

      <R suffix="18" x={540} y={295} w={70} h={38} label={`${d}18`} type="washroom" />
      <R suffix="17" x={540} y={337} w={70} h={38} label={`${d}17`} type="washroom" />
      <R suffix="16" x={540} y={379} w={70} h={38} label={`${d}16`} type="washroom" />
      <R suffix="15" x={540} y={421} w={70} h={38} label={`${d}15`} type="washroom" />
      <R suffix="08" x={540} y={615} w={70} h={38} label={`${d}08`} type="washroom" />
      <R suffix="07" x={540} y={657} w={70} h={38} label={`${d}07`} type="washroom" />

      <R suffix="26" x={250} y={385} w={170} h={60} type="lab" />
      <R suffix="27" x={250} y={455} w={170} h={60} type="lab" />
      <R suffix="28" x={250} y={525} w={170} h={60} type="lab" />
      <R suffix="29" x={250} y={595} w={170} h={60} type="lab" />

      <R suffix="14" x={435} y={385} w={95} h={130} />
      <R suffix="13" x={435} y={525} w={95} h={130} />
    </svg>
  );
};

// ─── Ground floor SVG ─────────────────────────────────────────────────────────
const GroundFloorSvg = ({ rooms, selectedId, onSelect }) => {
  const find = (num) => rooms.find(r => r.number === num) || {};
  const LX   = 92;

  const R = ({ num, x, y, w, h, label, type }) => {
    const room   = find(num);
    const rtype  = type || room.room_type || 'unknown';
    const status = room.status || 'normal';
    return (
      <RoomRect key={num} x={x} y={y} w={w} h={h}
        label={label || num} type={rtype} status={status}
        isSelected={room.id === selectedId}
        onClick={() => room.id && onSelect(room)}
      />
    );
  };

  return (
    <svg viewBox="0 0 700 900" width="100%" height="100%" style={{ display: 'block' }}>
      <SvgDefs />
      <polygon points="90,30 400,30 660,250 660,870 90,870"
        fill={COLORS.floor} stroke="#b0bec5" strokeWidth="2" />

      <LiftColumn x={LX} yStart={50}  count={3} />
      <LiftColumn x={LX} yStart={370} count={2} />
      <LiftColumn x={LX} yStart={650} count={3} />

      <R num="VY001" x={115} y={50}  w={120} h={105} type="management" label="001" />
      <R num="VY002" x={115} y={170} w={120} h={105} />
      <R num="VY003" x={115} y={395} w={120} h={120} />
      <R num="VY004" x={115} y={530} w={120} h={120} />
      <R num="VY024" x={250} y={50}  w={140} h={145} type="management" label="024" />
      <R num="VY026" x={405} y={140} w={100} h={80}  type="faculty"    label="026" />
      <R num="VY027" x={250} y={265} w={185} h={70}  type="management" label="027" />
      <R num="VY028" x={250} y={345} w={185} h={65}  label="028" />
      <R num="VY029" x={250} y={420} w={185} h={65}  label="029" />
      <R num="VY030" x={250} y={495} w={185} h={65}  label="030" />
      <R num="VY016" x={450} y={345} w={100} h={110} label="016" />
      <R num="VY015" x={450} y={465} w={100} h={110} label="015" />
      <R num="VY014" x={450} y={585} w={100} h={100} type="lab" label="014" />
      <R num="VY007" x={310} y={640} w={120} h={80}  type="breakout" label="Breakout" />
    </svg>
  );
};

// ─── Generic grid (floor 6) ───────────────────────────────────────────────────
const GenericFloorGrid = ({ rooms, selectedId, onSelect }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px,1fr))', gap: '1rem', padding: '1.5rem' }}>
    {rooms.map(r => {
      const fill = COLORS[r.room_type] || COLORS.unknown;
      const dot  = STATUS_DOT[r.status] || STATUS_DOT.normal;
      return (
        <div key={r.id} onClick={() => onSelect(r)}
          style={{
            background: fill, color: '#fff', padding: '1rem 0.75rem',
            borderRadius: 6, cursor: 'pointer', textAlign: 'center',
            fontWeight: 600, fontSize: '0.85rem', position: 'relative',
            outline: r.id === selectedId ? '3px solid #ffc107' : 'none',
          }}>
          <span style={{
            position: 'absolute', top: 6, right: 6,
            width: 10, height: 10, borderRadius: '50%',
            background: dot, border: '1.5px solid #fff', display: 'block',
          }} />
          {r.number}
        </div>
      );
    })}
  </div>
);

// ─── Floor map selector ───────────────────────────────────────────────────────
const FloorMapSvg = ({ level, rooms, selectedId, onSelect }) => {
  const lvl = String(level);
  const detailed = ['1', '2', '3', '4', '5', '7'];
  if (lvl === '0') return <GroundFloorSvg rooms={rooms} selectedId={selectedId} onSelect={onSelect} />;
  if (detailed.includes(lvl)) return <DetailedFloorSvg level={lvl} rooms={rooms} selectedId={selectedId} onSelect={onSelect} />;
  return <GenericFloorGrid rooms={rooms} selectedId={selectedId} onSelect={onSelect} />;
};

// ─── shared tiny styles ────────────────────────────────────────────────────────
const outlineBtn = {
  display: 'inline-flex', alignItems: 'center',
  border: '1px solid rgba(255,255,255,0.55)',
  color: '#fff', borderRadius: 7, padding: '6px 14px',
  fontSize: 13, textDecoration: 'none', gap: 4,
};

// ═════════════════════════════════════════════════════════════════════════════
export default function StatusMap() {
  const [floors,        setFloors]       = useState([]);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [rooms,         setRooms]        = useState([]);
  const [loading,       setLoading]      = useState(true);
  const [selectedRoom,  setSelectedRoom] = useState(null);

  // Fetch floors + default floor on mount
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/admin/map');
        if (res.data.success) {
          setFloors(res.data.floors || []);
          // Default to 4th Floor (level 4)
          const def = (res.data.floors || []).find(f => f.level === 4) || res.data.floors?.[0];
          if (def) {
            setSelectedFloor(def);
            setRooms(res.data.rooms || []);
          }
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  // Fetch rooms when floor changes
  const selectFloor = async (floor) => {
    setSelectedFloor(floor);
    setSelectedRoom(null);
    setLoading(true);
    try {
      const res = await api.get(`/admin/map?floor=${floor.id}`);
      if (res.data.success) setRooms(res.data.rooms || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const issueCount   = rooms.filter(r => r.status === 'issue' || r.has_open_tickets).length;
  const normalCount  = rooms.length - issueCount;

  return (
    <>
      {/* ── Blue header ──────────────────────────────────────────────────── */}
      <div style={{ background: 'linear-gradient(135deg,#0b4d8c,#06316f)', color: '#fff', padding: '24px 0 28px' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <i className="bi bi-grid-3x3-gap" /> Live Status Map
              </h1>
              <p style={{ margin: '4px 0 0', opacity: 0.75, fontSize: 13 }}>Real-time view of room status across Vyas Building</p>
            </div>
            <Link to="/admin" style={outlineBtn}>
              <i className="bi bi-arrow-left" /> Back to Dashboard
            </Link>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 20, paddingBottom: 40 }}>

        {/* ── Legend ───────────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', marginBottom: 18, fontSize: 13 }}>
          <span style={{ fontWeight: 600, color: '#555' }}>Status:</span>
          {[['#22c55e','Normal'],['#e53935','Issue Reported'],['#f59e0b','Issue in Progress']].map(([c,l]) => (
            <span key={l} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <span style={{ width:10, height:10, borderRadius:'50%', background:c, display:'inline-block' }} />
              {l}
            </span>
          ))}
          <span style={{ width:1, height:18, background:'#ddd' }} />
          <span style={{ fontWeight: 600, color: '#555' }}>Room Types:</span>
          {[['#1a56bb','Classroom'],['#0e9f84','Lab'],['#e53935','Washroom']].map(([c,l]) => (
            <span key={l} style={{ display:'flex', alignItems:'center', gap:5 }}>
              <span style={{ width:12, height:12, borderRadius:2, background:c, display:'inline-block' }} />
              {l}
            </span>
          ))}
        </div>

        {/* ── Floor tabs ───────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {[...floors].sort((a,b) => a.level - b.level).map(floor => {
            const floorRoomIssues = floor.id === selectedFloor?.id ? issueCount : 0;
            const isActive = selectedFloor?.id === floor.id;
            return (
              <button key={floor.id} onClick={() => selectFloor(floor)}
                style={{
                  padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                  border: isActive ? 'none' : '1px solid #ddd',
                  background: isActive ? '#1a56bb' : '#fff',
                  color: isActive ? '#fff' : '#555',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                  boxShadow: isActive ? '0 2px 8px rgba(26,86,187,0.25)' : 'none',
                }}>
                {floor.name}
                {isActive && issueCount > 0 && (
                  <span style={{
                    background: '#22c55e', color: '#fff', fontSize: 10, fontWeight: 700,
                    padding: '1px 6px', borderRadius: 10,
                  }}>Open</span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Map card ─────────────────────────────────────────────────────── */}
        {selectedFloor && (
          <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 1px 8px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
            {/* Card header */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 20px', borderBottom: '1px solid #f0f0f0',
            }}>
              <h5 style={{ margin: 0, fontWeight: 700, fontSize: 16 }}>{selectedFloor.name}</h5>
              <div style={{ display: 'flex', gap: 8, fontSize: 12 }}>
                <span style={{ background: '#eff6ff', color: '#1a56bb', padding: '3px 10px', borderRadius: 12, fontWeight: 600 }}>
                  {rooms.length} rooms
                </span>
                <span style={{ background: '#fff5f5', color: '#e53935', padding: '3px 10px', borderRadius: 12, fontWeight: 600, display:'flex', alignItems:'center', gap:4 }}>
                  <span style={{ width:8,height:8,borderRadius:'50%',background:'#e53935',display:'inline-block' }} />
                  {issueCount} issue
                </span>
                <span style={{ background: '#f0fdf4', color: '#22c55e', padding: '3px 10px', borderRadius: 12, fontWeight: 600, display:'flex', alignItems:'center', gap:4 }}>
                  <span style={{ width:8,height:8,borderRadius:'50%',background:'#22c55e',display:'inline-block' }} />
                  {normalCount} Normal
                </span>
              </div>
            </div>

            {/* Map body */}
            <div style={{ padding: '12px', minHeight: 400 }}>
              {loading ? (
                <div style={{ display:'flex', justifyContent:'center', padding:60 }}>
                  <div className="spinner-border text-primary" role="status" />
                </div>
              ) : (
                <div style={{ maxWidth: 520, margin: '0 auto' }}>
                  <FloorMapSvg
                    level={selectedFloor.level}
                    rooms={rooms}
                    selectedId={selectedRoom?.id}
                    onSelect={setSelectedRoom}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Room detail popover ───────────────────────────────────────────── */}
        {selectedRoom && (
          <div style={{
            marginTop: 20, background: '#fff', borderRadius: 10,
            boxShadow: '0 1px 8px rgba(0,0,0,0.1)',
            padding: '16px 20px', display: 'flex', alignItems: 'flex-start',
            justifyContent: 'space-between', gap: 16,
          }}>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e' }}>{selectedRoom.number}</div>
              <div style={{ fontSize: 13, color: '#888', marginTop: 2, textTransform: 'capitalize' }}>
                {selectedRoom.room_type} · {selectedFloor?.name}
              </div>
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <span style={{
                  display: 'inline-block', padding: '3px 10px', borderRadius: 12,
                  fontSize: 11, fontWeight: 700,
                  background: STATUS_DOT[selectedRoom.status] || STATUS_DOT.normal,
                  color: '#fff',
                }}>
                  {selectedRoom.status === 'issue' ? 'Issue Reported' : selectedRoom.status === 'in-progress' ? 'In Progress' : 'Normal'}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Link to={`/admin?floor=${selectedFloor?.id}`}
                style={{ background: '#1a56bb', color: '#fff', border: 'none', borderRadius: 7, padding: '7px 14px', fontSize: 13, textDecoration: 'none', fontWeight: 600 }}>
                View Tickets
              </Link>
              <button onClick={() => setSelectedRoom(null)}
                style={{ background: '#f0f0f0', border: 'none', borderRadius: 7, padding: '7px 10px', cursor: 'pointer', fontSize: 14 }}>
                ✕
              </button>
            </div>
          </div>
        )}

        {/* ── Issue rooms summary ───────────────────────────────────────────── */}
        {selectedFloor && issueCount > 0 && (
          <div style={{ background: '#fff', borderRadius: 10, boxShadow: '0 1px 8px rgba(0,0,0,0.07)', marginTop: 20, padding: '16px 20px' }}>
            <h6 style={{ fontWeight: 700, color: '#e53935', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
              <i className="bi bi-exclamation-triangle-fill" /> Rooms with Issues on {selectedFloor.name}
            </h6>
            <div className="row g-3">
              {rooms.filter(r => r.status === 'issue' || r.has_open_tickets).map(r => (
                <div key={r.id} className="col-md-4 col-lg-3">
                  <div style={{ background: '#fff5f5', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px' }}>
                    <div style={{ fontWeight: 700 }}>{r.number}</div>
                    <div style={{ fontSize: 12, color: '#888', marginTop: 2, textTransform: 'capitalize' }}>{r.room_type}</div>
                    <span style={{ display:'inline-block', marginTop:6, background:'#e53935', color:'#fff', fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:10 }}>Issue</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
