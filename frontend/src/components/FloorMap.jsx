import React from 'react';

// ─────────────────────────────────────────────
//  Colour palette (matches original-style.css)
// ─────────────────────────────────────────────
const COLORS = {
  class:      '#1a56bb',
  lab:        '#0e9f84',
  washroom:   '#e53935',
  management: '#6c757d',
  faculty:    '#f97316',
  breakout:   '#0e9f84',
  unknown:    '#adb5bd',
  floor:      '#dde3ea',
  stroke:     '#ffffff',
  lift:       '#e91e8c',
};

// ─────────────────────────────────────────────
//  Shared SVG defs (glow filter)
// ─────────────────────────────────────────────
const SvgDefs = () => (
  <defs>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

// ─────────────────────────────────────────────
//  Single Room Rectangle
// ─────────────────────────────────────────────
const RoomRect = ({ num, x, y, w, h, label, type, room, selectedRoomId, onSelectRoom }) => {
  const isSelected  = room && room.id === selectedRoomId;
  const isIssue     = room && room.status === 'issue';
  const fill        = COLORS[type] || COLORS.unknown;
  const strokeColor = isSelected ? '#ffc107' : COLORS.stroke;
  const strokeWidth = isSelected ? 3.5 : 1.5;
  const fontSize    = Math.min(w, h) < 35 ? 8 : w < 55 ? 9 : 11;

  return (
    <g
      style={{ cursor: room ? 'pointer' : 'default' }}
      onClick={() => room && onSelectRoom && onSelectRoom(room)}
    >
      <rect
        x={x} y={y} width={w} height={h}
        rx={3}
        fill={isIssue ? '#b71c1c' : fill}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        opacity={room ? 1 : 0.45}
        style={isSelected ? { filter: 'drop-shadow(0 0 6px rgba(255,193,7,0.8))' } : {}}
      />
      <text
        x={x + w / 2} y={y + h / 2}
        textAnchor="middle" dominantBaseline="middle"
        fill="#fff"
        fontSize={fontSize}
        fontWeight={isSelected ? 800 : 600}
        fontFamily="'Segoe UI', sans-serif"
        pointerEvents="none" userSelect="none"
      >
        {label || num}
      </text>
    </g>
  );
};

// ─────────────────────────────────────────────
//  Lift / Elevator Badge
//  · Sits inside the building polygon on the left wall
//  · Width=22, Height=24 fits the 25-px gap between x=90 and x=115
//  · Stride = 28px  (24 height + 4 gap)
//  · Clicking creates a synthetic "lift room" and calls onSelectRoom
// ─────────────────────────────────────────────
const LW = 22;   // badge width
const LH = 24;   // badge height
const LSTRIDE = 28; // vertical stride between badges

const LiftBadge = ({ x, y, liftId, selectedRoomId, onSelectRoom }) => {
  // Build a synthetic room object so the main form can display it
  const pseudoRoom = {
    id:        liftId,
    number:    liftId,
    name:      'Elevator / Lift',
    room_type: 'lift',
  };
  const isSelected = liftId === selectedRoomId;

  return (
    <g
      onClick={() => onSelectRoom && onSelectRoom(pseudoRoom)}
      style={{ cursor: 'pointer' }}
    >
      <rect
        x={x} y={y} width={LW} height={LH}
        rx={4}
        fill={isSelected ? '#ad1457' : COLORS.lift}
        stroke={isSelected ? '#ffc107' : '#fff'}
        strokeWidth={isSelected ? 2.5 : 1.5}
        style={isSelected ? { filter: 'drop-shadow(0 0 5px rgba(255,193,7,0.8))' } : {}}
      />
      <text
        x={x + LW / 2} y={y + LH / 2}
        textAnchor="middle" dominantBaseline="middle"
        fill="#fff" fontSize={10} fontWeight={700}
        fontFamily="'Segoe UI', sans-serif"
        pointerEvents="none"
      >
        L
      </text>
    </g>
  );
};

// ─────────────────────────────────────────────
//  Helper: render a column of lift badges
//  x       – x position of badge rect
//  yStart  – y of first badge
//  count   – number of badges
//  prefix  – e.g. 'LIFT-4-A'  → badge ids LIFT-4-A-0, LIFT-4-A-1, …
// ─────────────────────────────────────────────
const LiftColumn = ({ x, yStart, count, prefix, selectedRoomId, onSelectRoom }) =>
  Array.from({ length: count }).map((_, i) => (
    <LiftBadge
      key={`${prefix}-${i}`}
      liftId={`${prefix}-${i}`}
      x={x}
      y={yStart + i * LSTRIDE}
      selectedRoomId={selectedRoomId}
      onSelectRoom={onSelectRoom}
    />
  ));

// ═════════════════════════════════════════════
//  DETAILED FLOOR (floors 1-5, 7)
//  Same room template for every floor — only the digit prefix changes
// ═════════════════════════════════════════════
const renderDetailedFloor = ({ level, rooms, selectedRoomId, onSelectRoom }) => {
  const d    = String(level);
  const fp   = (suffix) => `VY${d}${suffix}`;
  const find = (suffix) => rooms.find(r => r.number === fp(suffix));

  const R = ({ suffix, x, y, w, h, label, type }) => {
    const room     = find(suffix);
    const roomType = type || (room ? room.room_type : 'unknown');
    return (
      <RoomRect
        key={fp(suffix)}
        num={fp(suffix)}
        x={x} y={y} w={w} h={h}
        label={label || fp(suffix)}
        type={roomType}
        room={room}
        selectedRoomId={selectedRoomId}
        onSelectRoom={onSelectRoom}
      />
    );
  };

  // Lift badge x-position: 92 (inside building left edge at 90, rooms start at 115)
  const LX = 92;

  return (
    <svg viewBox="0 0 700 850" width="100%" height="100%" style={{ display: 'block' }}>
      <SvgDefs />

      {/* ── Building outline ── */}
      <polygon
        points="90,30 400,30 660,230 660,810 90,810"
        fill={COLORS.floor} stroke="#b0bec5" strokeWidth="2"
      />

      {/* ══ LIFT BADGES (inside the building left wall) ══ */}
      {/* Top cluster × 3 */}
      <LiftColumn x={LX} yStart={50}  count={3} prefix={`LIFT-${d}-T`} selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />
      {/* Mid pair × 2 */}
      <LiftColumn x={LX} yStart={355} count={2} prefix={`LIFT-${d}-M`} selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />
      {/* Bottom cluster × 3 */}
      <LiftColumn x={LX} yStart={635} count={3} prefix={`LIFT-${d}-B`} selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />

      {/* ══ LEFT COLUMN – Classrooms ══ */}
      <R suffix="01" x={115} y={50}  w={120} h={105} />
      <R suffix="02" x={115} y={170} w={120} h={105} />
      <R suffix="03" x={115} y={385} w={120} h={120} />
      <R suffix="04" x={115} y={520} w={120} h={120} />

      {/* ══ TOP CENTRE ══ */}
      <R suffix="24" x={250} y={50}  w={140} h={145} type="class" />
      <R suffix="22" x={405} y={130} w={100} h={80}  type="lab"   />

      {/* ══ RIGHT EDGE – washrooms ══ */}
      <R suffix="18" x={540} y={295} w={70} h={38} label={`${d}18`} type="washroom" />
      <R suffix="17" x={540} y={337} w={70} h={38} label={`${d}17`} type="washroom" />
      <R suffix="16" x={540} y={379} w={70} h={38} label={`${d}16`} type="washroom" />
      <R suffix="15" x={540} y={421} w={70} h={38} label={`${d}15`} type="washroom" />
      <R suffix="08" x={540} y={615} w={70} h={38} label={`${d}08`} type="washroom" />
      <R suffix="07" x={540} y={657} w={70} h={38} label={`${d}07`} type="washroom" />

      {/* ══ CENTRE LABS ══ */}
      <R suffix="26" x={250} y={385} w={170} h={60} type="lab" />
      <R suffix="27" x={250} y={455} w={170} h={60} type="lab" />
      <R suffix="28" x={250} y={525} w={170} h={60} type="lab" />
      <R suffix="29" x={250} y={595} w={170} h={60} type="lab" />

      {/* ══ RIGHT CLASSROOMS ══ */}
      <R suffix="14" x={435} y={385} w={95} h={130} />
      <R suffix="13" x={435} y={525} w={95} h={130} />
    </svg>
  );
};

// ═════════════════════════════════════════════
//  GROUND FLOOR
// ═════════════════════════════════════════════
const renderGroundFloor = ({ rooms, selectedRoomId, onSelectRoom }) => {
  const find = (num) => rooms.find(r => r.number === num);

  const R = ({ num, x, y, w, h, label, type }) => {
    const room     = find(num);
    const roomType = type || (room ? room.room_type : 'unknown');
    return (
      <RoomRect
        key={num} num={num} x={x} y={y} w={w} h={h}
        label={label || num} type={roomType} room={room}
        selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom}
      />
    );
  };

  const LX = 92;

  return (
    <svg viewBox="0 0 700 900" width="100%" height="100%" style={{ display: 'block' }}>
      <SvgDefs />
      <polygon points="90,30 400,30 660,250 660,870 90,870"
        fill={COLORS.floor} stroke="#b0bec5" strokeWidth="2" />

      <LiftColumn x={LX} yStart={50}  count={3} prefix="LIFT-0-T" selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />
      <LiftColumn x={LX} yStart={370} count={2} prefix="LIFT-0-M" selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />
      <LiftColumn x={LX} yStart={650} count={3} prefix="LIFT-0-B" selectedRoomId={selectedRoomId} onSelectRoom={onSelectRoom} />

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

      <R num="VY007" x={310} y={640} w={120} h={80} type="breakout" label="Breakout" />
    </svg>
  );
};

// ═════════════════════════════════════════════
//  GENERIC FLOOR (6th – only a few rooms)
// ═════════════════════════════════════════════
const renderGenericFloor = ({ rooms, selectedRoomId, onSelectRoom }) => (
  <div style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
    gap: '1rem',
    padding: '1.5rem',
  }}>
    {rooms.map(room => {
      const fill       = COLORS[room.room_type] || COLORS.unknown;
      const isSelected = room.id === selectedRoomId;
      return (
        <div
          key={room.id}
          onClick={() => onSelectRoom && onSelectRoom(room)}
          style={{
            background:    fill,
            color:         '#fff',
            padding:       '1rem 0.75rem',
            borderRadius:  6,
            cursor:        'pointer',
            textAlign:     'center',
            fontWeight:    600,
            fontSize:      '0.85rem',
            outline:       isSelected ? '3px solid #ffc107' : 'none',
            outlineOffset: 2,
            boxShadow:     isSelected ? '0 0 10px rgba(255,193,7,0.6)' : 'none',
          }}
        >
          {room.number}
        </div>
      );
    })}
  </div>
);

// ═════════════════════════════════════════════
//  Main Export
// ═════════════════════════════════════════════
const FloorMap = ({ level, rooms = [], selectedRoomId, onSelectRoom }) => {
  const lvl            = String(level);
  const detailedFloors = ['1', '2', '3', '4', '5', '7'];

  let content;
  if (lvl === '0') {
    content = renderGroundFloor({ rooms, selectedRoomId, onSelectRoom });
  } else if (detailedFloors.includes(lvl)) {
    content = renderDetailedFloor({ level: lvl, rooms, selectedRoomId, onSelectRoom });
  } else {
    content = renderGenericFloor({ rooms, selectedRoomId, onSelectRoom });
  }

  return (
    <div style={{ width: '100%', maxWidth: 520, margin: '0 auto', padding: '0.5rem' }}>
      {content}
    </div>
  );
};

export default FloorMap;
