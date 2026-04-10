import React from 'react';

const ImportanceSlider = ({ value, onChange, label }) => {
  return (
    <div className="mb-3">
      <label className="form-label d-flex justify-content-between">
        <span>{label || 'Importance'}</span>
        <span className="badge bg-primary">{value}/5</span>
      </label>
      <input
        type="range"
        className="form-range"
        min="1"
        max="5"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
      />
      <div className="d-flex justify-content-between">
        <small className="text-muted">Low</small>
        <small className="text-muted">High</small>
      </div>
    </div>
  );
};

export default ImportanceSlider;