import React from 'react';
import '../../Shared/SharedForm.css'; // Import the new shared CSS

const NewComplaint = () => {
  return (
    <div className="form-page-container container">
      <div className="form-card-container">
        <h2>Report a New Issue</h2>
        <p>Found a problem on your route? Report it here.</p>
        <form className="styled-form">
          <div className="form-group">
            <label htmlFor="binId">Bin ID (if applicable)</label>
            <input type="text" id="binId" placeholder="e.g., PN001" />
          </div>
          <div className="form-group">
            <label htmlFor="issueType">Type of Issue</label>
            <select id="issueType" required>
              <option value="">-- Select an issue --</option>
              <option value="roadblock">Roadblock</option>
              <option value="damaged_bin">Damaged Bin</option>
              <option value="public_spill">Public Waste Spill</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="photo">Upload Photo</label>
            <input type="file" id="photo" accept="image/*" />
          </div>
          <button type="submit" className="btn btn-primary btn-submit">Submit Report</button>
        </form>
      </div>
    </div>
  );
};

export default NewComplaint;