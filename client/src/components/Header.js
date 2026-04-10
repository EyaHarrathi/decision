import React from 'react';

const Header = () => {
  return (
    <div className="text-center mb-4">
      <h1 className="display-4 fw-bold" style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent'
      }}>
        DecisionFlip
      </h1>
      <p className="lead text-muted">Stop overthinking. Start deciding.</p>
    </div>
  );
};

export default Header;