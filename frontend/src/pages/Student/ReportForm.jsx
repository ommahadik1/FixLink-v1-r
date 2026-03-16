import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, apiMultipart } from '../../api';
import FloorMap from '../../components/FloorMap';
import { Modal } from 'bootstrap';

export default function ReportForm() {
  const [searchParams] = useSearchParams();
  const rawRoomParam = searchParams.get('room');
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Selections
  const [selectedFloorId, setSelectedFloorId] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [assets, setAssets] = useState([]);
  
  // Form State
  const [formData, setFormData] = useState({
    reporter_name: '',
    prn: '',
    reporter_email: '',
    issue_type: '',
    asset_id: '',
    description: '',
    image: null
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState([]);
  const [successTicketId, setSuccessTicketId] = useState(null);
  const modalRef = useRef(null);
  const bsModalRef = useRef(null);

  useEffect(() => {
    fetchFormData();
  }, [rawRoomParam]);

  useEffect(() => {
    if (successTicketId && modalRef.current) {
      if (!bsModalRef.current) {
        bsModalRef.current = new Modal(modalRef.current);
      }
      bsModalRef.current.show();
    }
  }, [successTicketId]);

  const fetchFormData = async () => {
    try {
      const qs = rawRoomParam ? `?room=${rawRoomParam}` : '';
      const res = await api.get(`/report/form-data${qs}`);
      if (res.data.success) {
        setData(res.data);
        if (res.data.selected_floor) {
          setSelectedFloorId(res.data.selected_floor);
          await loadFloorRooms(res.data.selected_floor, res.data.selected_room);
        }
      }
    } catch (err) {
      setErrors(['Failed to load form configuration']);
    } finally {
      setLoading(false);
    }
  };

  const loadFloorRooms = async (floorId, targetRoomId = null) => {
    try {
      const res = await api.get(`/rooms/floor/${floorId}`);
      if (res.data.success) {
        setRooms(res.data.rooms);
        if (targetRoomId) {
          const matched = res.data.rooms.find(r => r.id === targetRoomId);
          if (matched) handleSelectRoom(matched);
        } else {
          setSelectedRoom(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFloorChange = async (e) => {
    const floorId = e.target.value;
    setSelectedFloorId(floorId);
    if (!floorId) {
      setRooms([]);
      setSelectedRoom(null);
      return;
    }
    await loadFloorRooms(floorId);
  };

  const handleSelectRoom = async (room) => {
    setSelectedRoom(room);
    setFormData(prev => ({ ...prev, asset_id: '' }));
    try {
      const res = await api.get(`/assets/${room.id}`);
      if (res.data.success) {
        setAssets(res.data.assets);
      }
    } catch (e) {
      console.error('Assets err', e);
    }
  };

  const validateForm = () => {
    let isValid = true;
    let newErrors = [];

    if (!document.getElementById('prn').checkValidity()) {
      newErrors.push('PRN must be numeric');
      isValid = false;
    }

    const email = formData.reporter_email.toLowerCase().trim();
    if (email && !email.endsWith('@mitwpu.edu.in')) {
      newErrors.push('Please use your official College Email (@mitwpu.edu.in)');
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRoom) {
      setErrors(['Please select a room from the map first.']);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    setErrors([]);

    const formPayload = new FormData();
    formPayload.append('room_id', selectedRoom.id);
    formPayload.append('reporter_name', formData.reporter_name);
    formPayload.append('prn', formData.prn);
    formPayload.append('reporter_email', formData.reporter_email);
    formPayload.append('issue_type', formData.issue_type);
    formPayload.append('description', formData.description);
    if (formData.asset_id) formPayload.append('asset_id', formData.asset_id);
    if (formData.image) formPayload.append('image', formData.image);

    try {
      const res = await apiMultipart.post('/report', formPayload);
      if (res.data.success) {
        setSuccessTicketId(res.data.ticket_id);
        
        // Reset form but keep selected room
        setFormData({
          reporter_name: '',
          prn: '',
          reporter_email: '',
          issue_type: '',
          asset_id: '',
          description: '',
          image: null
        });
        document.getElementById('reportForm').reset();
      } else {
        setErrors(res.data.errors || ['An error occurred']);
      }
    } catch (err) {
      setErrors([err.response?.data?.errors?.[0] || 'Unknown error submitting ticket']);
    } finally {
      setSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const closeSuccessModal = () => {
    if (bsModalRef.current) {
      bsModalRef.current.hide();
    }
    setSuccessTicketId(null);
    setSelectedRoom(null);
    setSelectedFloorId('');
    setRooms([]);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  const selectedFloorObj = data?.floors?.find(f => f.id.toString() === selectedFloorId?.toString());
  const displayLevel = selectedFloorObj?.level !== undefined ? selectedFloorObj.level : 0;

  return (
    <>
      {/* Success Modal */}
      <div className="modal fade" id="successModal" tabIndex="-1" aria-hidden="true" ref={modalRef}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-body text-center p-5">
              <div className="success-checkmark">
                <div className="check-icon">
                  <span className="icon-line line-tip"></span>
                  <span className="icon-line line-long"></span>
                  <div className="icon-circle"></div>
                  <div className="icon-fix"></div>
                </div>
              </div>
              <h3 className="mt-4 mb-2">Thank You!</h3>
              <p className="text-muted">Your report has been submitted successfully.</p>
              <div className="ticket-info mt-3">
                <span className="ticket-label">Ticket ID:</span>
                <span className="ticket-id" id="successTicketId">
                  #{successTicketId ? String(successTicketId).padStart(4, '0') : '0000'}
                </span>
              </div>
              <button type="button" className="btn btn-primary mt-4" onClick={closeSuccessModal}>
                Submit Another Report
              </button>
            </div>
          </div>
        </div>
      </div>

      <section className="report-section">
        <div className="container-fluid">
          <div className="row">
            {/* Left Panel: Map */}
            <div className="col-lg-7 col-xl-8">
              <div className="map-panel slide-up">
                <div className="map-header">
                  <h4 className="map-title">
                    <i className="bi bi-map me-2"></i>Select Your Room
                  </h4>
                  <div className="floor-selector">
                    <label htmlFor="floorSelect" className="form-label me-2">Floor:</label>
                    <select
                      className="form-select form-select-sm"
                      id="floorSelect"
                      value={selectedFloorId}
                      onChange={handleFloorChange}
                      style={{ width: 'auto' }}
                    >
                      <option value="">Select Floor</option>
                      {data?.floors?.map(f => (
                        <option key={f.id} value={f.id} data-level={f.level}>{f.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="floor-map-container" id="floorMapContainer">
                  {!selectedFloorId ? (
                    <div className="floor-map-placeholder">
                      <i className="bi bi-building display-1 text-muted"></i>
                      <p className="mt-3">Select a floor to view the interactive map</p>
                    </div>
                  ) : (
                    <FloorMap
                      level={displayLevel}
                      rooms={rooms}
                      selectedRoomId={selectedRoom?.id}
                      onSelectRoom={handleSelectRoom}
                    />
                  )}
                </div>

                <div className="map-legend">
                  <span className="legend-item">
                    <span className="legend-color class"></span>
                    <span>Classroom</span>
                  </span>
                  <span className="legend-item">
                    <span className="legend-color lab"></span>
                    <span>Lab</span>
                  </span>
                  <span className="legend-item">
                    <span className="legend-color washroom"></span>
                    <span>Washroom</span>
                  </span>
                  <span className="legend-item">
                    <span className="legend-color selected"></span>
                    <span>Selected</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right Panel: Form */}
            <div className="col-lg-5 col-xl-4">
              <div className="form-panel slide-up" style={{ animationDelay: '0.1s' }}>
                <div className="form-header">
                  <img src="/src/assets/logo-lm.png" alt="MIT-WPU Logo" className="form-logo" />
                  <h4 className="form-title">Report Issue</h4>
                  {rawRoomParam && !selectedRoom && (
                    <div className="room-detected-badge">
                      <i className="bi bi-check-circle-fill me-1"></i>
                      Room detected: <strong>{rawRoomParam}</strong>
                    </div>
                  )}
                </div>

                {errors.length > 0 && (
                  <div id="errorAlert" className="alert alert-danger" style={{ display: 'block' }}>
                    <i className="bi bi-exclamation-triangle-fill me-2"></i>
                    <span id="errorMessage">
                      {errors.map((err, i) => (
                        <div key={i}>{err}</div>
                      ))}
                    </span>
                  </div>
                )}

                <form id="reportForm" onSubmit={handleSubmit} encType="multipart/form-data">
                  {/* Selected Room Display */}
                  <div className="selected-room-display" id="selectedRoomDisplay">
                    {selectedRoom ? (
                      <div className="room-selected">
                        <i className="bi bi-check-circle-fill me-2"></i>
                        <span className="room-number">{selectedRoom.name || selectedRoom.number}</span>
                        <small className="d-block">Selected</small>
                      </div>
                    ) : (
                      <div className="room-placeholder">
                        <i className="bi bi-door-open"></i>
                        <span>No room selected</span>
                      </div>
                    )}
                  </div>

                  {/* Reporter Info */}
                  <div className="form-section">
                    <h6 className="form-section-title">
                      <i className="bi bi-person me-1"></i>Your Information
                    </h6>
                    <div className="mb-3">
                      <label htmlFor="reporter_name" className="form-label">Full Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="reporter_name"
                        name="reporter_name"
                        placeholder="Enter your full name"
                        required
                        value={formData.reporter_name}
                        onChange={e => setFormData({ ...formData, reporter_name: e.target.value })}
                      />
                    </div>
                    <div className="mb-3">
                      <label htmlFor="prn" className="form-label">PRN *</label>
                      <input
                        type="text"
                        className="form-control"
                        id="prn"
                        name="prn"
                        placeholder="Enter your PRN number"
                        required
                        pattern="[0-9]+"
                        value={formData.prn}
                        onChange={e => setFormData({ ...formData, prn: e.target.value.replace(/[^0-9]/g, '') })}
                      />
                      <div className="invalid-feedback">PRN must be numeric</div>
                    </div>
                    <div className="mb-3">
                      <label htmlFor="reporter_email" className="form-label">Email Address *</label>
                      <input
                        type="email"
                        className="form-control"
                        id="reporter_email"
                        name="reporter_email"
                        placeholder="yourname@mitwpu.edu.in"
                        required
                        value={formData.reporter_email}
                        onChange={e => setFormData({ ...formData, reporter_email: e.target.value })}
                      />
                      <div className="invalid-feedback">Please use your official College Email</div>
                    </div>
                  </div>

                  {/* Issue Details */}
                  <div className="form-section">
                    <h6 className="form-section-title">
                      <i className="bi bi-exclamation-circle me-1"></i>Issue Details
                    </h6>
                    <div className="mb-3">
                      <label htmlFor="issue_type" className="form-label">Issue Type *</label>
                      <select
                        className="form-select"
                        id="issue_type"
                        name="issue_type"
                        required
                        value={formData.issue_type}
                        onChange={e => setFormData({ ...formData, issue_type: e.target.value })}
                      >
                        <option value="">Select Issue Type</option>
                        {data?.issue_types?.map(t => (
                          <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-3">
                      <label htmlFor="asset_id" className="form-label">Related Asset (Optional)</label>
                      <select
                        className="form-select"
                        id="asset_id"
                        name="asset_id"
                        disabled={!selectedRoom || assets.length === 0}
                        value={formData.asset_id}
                        onChange={e => setFormData({ ...formData, asset_id: e.target.value })}
                      >
                        <option value="">{assets.length === 0 && selectedRoom ? 'No assets listed' : 'Select Asset'}</option>
                        {assets.map(a => (
                          <option key={a.id} value={a.id}>{a.name} ({a.asset_type})</option>
                        ))}
                      </select>
                    </div>
                    <div className="mb-3">
                      <label htmlFor="description" className="form-label">Description *</label>
                      <textarea
                        className="form-control"
                        id="description"
                        name="description"
                        rows="3"
                        placeholder="Describe the issue in detail..."
                        required
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                      ></textarea>
                    </div>
                    <div className="mb-3">
                      <label htmlFor="image" className="form-label">Upload Image</label>
                      <input
                        type="file"
                        className="form-control"
                        id="image"
                        name="image"
                        accept="image/png, image/jpeg, image/jpg, image/gif, image/webp"
                        onChange={e => {
                          const file = e.target.files?.[0];
                          if (file && file.size > 16 * 1024 * 1024) {
                            alert('File size must be less than 16MB');
                            e.target.value = '';
                            setFormData({ ...formData, image: null });
                            return;
                          }
                          setFormData({ ...formData, image: file || null });
                        }}
                      />
                      <div className="form-text">Max 16MB (PNG, JPG, GIF)</div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button type="submit" className="btn btn-primary w-100" id="submitBtn" disabled={submitting}>
                    {submitting ? (
                      <><i className="bi bi-hourglass-split me-2"></i>Submitting...</>
                    ) : (
                      <><i className="bi bi-send me-2"></i>Submit Report</>
                    )}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
