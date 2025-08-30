import React from 'react';
import { FaMapMarkedAlt, FaUsers, FaTools } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './OfficerDashboard.css'; // Uses the same CSS as WorkerDashboard

const OfficerDashboard = () => {
  return (
    <div className="officer-dashboard-page container fade-in">
      <header className="page-header">
        <h1>Officer Dashboard</h1>
        <p>Oversee the city's sanitation operations from here.</p>
      </header>
      <div className="dashboard-grid">
        <div className="live-map-card card">
          <h3>Live Bin Map</h3>
          <div className="map-placeholder">
            <FaMapMarkedAlt />
            <p>Live map view will be here</p>
          </div>
        </div>
        <div className="quick-actions">
          <Link to="/officer/manage-workers" className="dashboard-card card">
            <FaUsers className="card-icon" />
            <h3>Manage Workers</h3>
            <p>Assign routes and monitor your workforce.</p>
          </Link>
          <Link to="/officer/update-bin" className="dashboard-card card">
            <FaTools className="card-icon" />
            <h3>Manage Bins</h3>
            <p>Add new smart bins or update existing ones.</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OfficerDashboard;