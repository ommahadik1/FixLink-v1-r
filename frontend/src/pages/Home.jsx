import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  const heroImage = '/src/assets/logo-lm.png';
  return (
    <>
      {/* Hero Section */}
      <section className="hero-section vyas-hero">
          <div className="container">
              <div className="row align-items-center min-vh-75">
                  <div className="col-lg-6 fade-in">
                      <div className="hero-content">
                          <div className="building-badge mb-3">
                              <i className="bi bi-building me-2"></i>Vyas Building
                          </div>
                          <h1 className="hero-title">Smart Room Maintenance & Asset Tracker</h1>
                          <p className="hero-subtitle">
                              Report room issues quickly using our interactive floor map. 
                              Select your floor, tap your room, and submit your maintenance request.
                          </p>
                          <div className="hero-buttons mt-4">
                              <Link to="/report" className="btn btn-primary btn-lg me-3">
                                  <i className="bi bi-map me-2"></i>Report an Issue
                              </Link>
                              <Link to="/login" className="btn btn-outline-light btn-lg">
                                  <i className="bi bi-shield-lock me-2"></i>Admin Login
                              </Link>
                          </div>
                      </div>
                  </div>
                  <div className="col-lg-6 fade-in" style={{ animationDelay: '0.2s' }}>
                      <div className="hero-illustration">
                          <div className="floor-preview-card slide-up">
                              <div className="floor-preview-header">
                                  <span className="floor-label">4th Floor</span>
                                  <i className="bi bi-layers"></i>
                              </div>
                              <div className="floor-preview-map">
                                  <div className="preview-wing left">
                                      <div className="preview-room class">VY401</div>
                                      <div className="preview-room class">VY402</div>
                                      <div className="preview-room class">VY403</div>
                                      <div className="preview-room class">VY404</div>
                                  </div>
                                  <div className="preview-center">
                                      <div className="preview-room lab">VY426</div>
                                      <div className="preview-room lab">VY427</div>
                                      <div className="preview-room lab">VY428</div>
                                      <div className="preview-room lab">VY429</div>
                                  </div>
                                  <div className="preview-wing right">
                                      <div className="preview-room class">VY414</div>
                                      <div className="preview-room class">VY413</div>
                                      <div className="preview-room washroom">WC</div>
                                  </div>
                              </div>
                          </div>
                          <div className="feature-card slide-up" style={{ animationDelay: '0.1s' }}>
                              <i className="bi bi-qr-code-scan feature-icon"></i>
                              <h4>QR Code Access</h4>
                              <p>Scan room QR codes to report instantly</p>
                          </div>
                          <div className="feature-card slide-up" style={{ animationDelay: '0.2s' }}>
                              <i className="bi bi-lightning-charge feature-icon"></i>
                              <h4>Quick Response</h4>
                              <p>Track your report status in real-time</p>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* Features Section */}
      <section className="features-section py-5">
          <div className="container">
              <div className="row">
                  <div className="col-12 text-center mb-5 fade-in">
                      <h2 className="section-title">How It Works</h2>
                      <p className="section-subtitle">Three simple steps to report maintenance issues</p>
                  </div>
              </div>
              <div className="row g-4">
                  <div className="col-md-4 fade-in" style={{ animationDelay: '0.1s' }}>
                      <div className="step-card">
                          <div className="step-number">1</div>
                          <i className="bi bi-layers step-icon"></i>
                          <h4>Select Floor</h4>
                          <p>Choose your floor from the dropdown or let QR code auto-select it</p>
                      </div>
                  </div>
                  <div className="col-md-4 fade-in" style={{ animationDelay: '0.2s' }}>
                      <div className="step-card">
                          <div className="step-number">2</div>
                          <i className="bi bi-hand-index-thumb step-icon"></i>
                          <h4>Tap Your Room</h4>
                          <p>Click on your room in the interactive floor map</p>
                      </div>
                  </div>
                  <div className="col-md-4 fade-in" style={{ animationDelay: '0.3s' }}>
                      <div className="step-card">
                          <div className="step-number">3</div>
                          <i className="bi bi-send-check step-icon"></i>
                          <h4>Submit Report</h4>
                          <p>Describe the issue and submit your maintenance request</p>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* Floor Guide Section */}
      <section className="floor-guide-section py-5">
          <div className="container">
              <div className="row">
                  <div className="col-12 text-center mb-4 fade-in">
                      <h2 className="section-title">Vyas Building Floors</h2>
                      <p className="section-subtitle">8 floors of classrooms and labs</p>
                  </div>
              </div>
              <div className="row g-3 justify-content-center">
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.1s' }}>
                      <div className="floor-card">
                          <span className="floor-level">7</span>
                          <span className="floor-name">7th Floor</span>
                      </div>
                  </div>
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.15s' }}>
                      <div className="floor-card">
                          <span className="floor-level">6</span>
                          <span className="floor-name">6th Floor</span>
                      </div>
                  </div>
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.2s' }}>
                      <div className="floor-card">
                          <span className="floor-level">5</span>
                          <span className="floor-name">5th Floor</span>
                      </div>
                  </div>
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.25s' }}>
                      <div className="floor-card highlight">
                          <span className="floor-level">4</span>
                          <span className="floor-name">4th Floor</span>
                          <small className="floor-note">Demo Floor</small>
                      </div>
                  </div>
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.3s' }}>
                      <div className="floor-card">
                          <span className="floor-level">3</span>
                          <span className="floor-name">3rd Floor</span>
                      </div>
                  </div>
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.35s' }}>
                      <div className="floor-card">
                          <span className="floor-level">2</span>
                          <span className="floor-name">2nd Floor</span>
                      </div>
                  </div>
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.4s' }}>
                      <div className="floor-card">
                          <span className="floor-level">1</span>
                          <span className="floor-name">1st Floor</span>
                      </div>
                  </div>
                  <div className="col-6 col-md-3 col-lg-2 fade-in" style={{ animationDelay: '0.45s' }}>
                      <div className="floor-card">
                          <span className="floor-level">G</span>
                          <span className="floor-name">Ground</span>
                      </div>
                  </div>
              </div>
          </div>
      </section>

      {/* Quick Links Section */}
      <section className="quick-links-section py-5">
          <div className="container">
              <div className="row">
                  <div className="col-12 text-center mb-4 fade-in">
                      <h2 className="section-title">Quick Access</h2>
                  </div>
              </div>
              <div className="row g-4 justify-content-center">
                  <div className="col-md-4 col-lg-3 fade-in" style={{ animationDelay: '0.1s' }}>
                      <Link to="/report" className="quick-link-card">
                          <i className="bi bi-plus-circle"></i>
                          <span>Report Issue</span>
                      </Link>
                  </div>
                  <div className="col-md-4 col-lg-3 fade-in" style={{ animationDelay: '0.2s' }}>
                      <Link to="/login" className="quick-link-card">
                          <i className="bi bi-shield-lock"></i>
                          <span>Admin Portal</span>
                      </Link>
                  </div>
                  <div className="col-md-4 col-lg-3 fade-in" style={{ animationDelay: '0.3s' }}>
                      <Link to="/admin/map" className="quick-link-card">
                          <i className="bi bi-map"></i>
                          <span>Status Map</span>
                      </Link>
                  </div>
              </div>
          </div>
      </section>
    </>
  );
};

export default Home;
