import React, { useEffect } from 'react';

const ValidationPopup = ({ show, onClose, message, suggestion, type, part, issue, misplacedItems }) => {
  useEffect(() => {
    if (show) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [show]);

  if (!show) return null;

  const getIcon = () => {
    switch(issue) {
      case 'nonsense':
        return '⌨️';
      case 'reversed':
      case 'misplaced':
        return '🔄';
      case 'trivial':
        return '🤷';
      case 'test':
        return '🧪';
      default:
        return '🤔';
    }
  };

  const getTitle = () => {
    switch(issue) {
      case 'nonsense':
        return 'This Looks Like Nonsense';
      case 'reversed':
        return 'Wait! Pros & Cons Are Mixed Up';
      case 'misplaced':
        return 'Some Items Are In Wrong Place';
      case 'trivial':
        return 'Too Simple For Analysis';
      case 'test':
        return 'Test Input Detected';
      default:
        return 'Hold On!';
    }
  };

  const getGradient = () => {
    switch(issue) {
      case 'reversed':
      case 'misplaced':
        return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
      case 'nonsense':
      case 'test':
        return 'linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%)';
      case 'trivial':
        return 'linear-gradient(135deg, #ffa502 0%, #ff7f50 100%)';
      default:
        return 'linear-gradient(135deg, #ff6b6b 0%, #ff8e8e 100%)';
    }
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ 
        backgroundColor: 'rgba(0,0,0,0.6)',
        zIndex: 1050,
        backdropFilter: 'blur(8px)'
      }}
      onClick={handleOverlayClick}
    >
      <div 
        className="bg-white rounded-4 shadow-lg"
        style={{ 
          maxWidth: '550px',
          width: '90%',
          animation: 'bounceIn 0.5s ease-out'
        }}
      >
        {/* Header */}
        <div 
          className="rounded-top-4 p-4 text-white"
          style={{ background: getGradient() }}
        >
          <div className="d-flex align-items-center mb-2">
            <span style={{ fontSize: '3rem' }} className="me-3">{getIcon()}</span>
            <h3 className="mb-0 fw-bold">{getTitle()}</h3>
          </div>
        </div>

        {/* Body */}
        <div className="p-4">
          <p className="fs-5 mb-3" style={{ color: '#2d3748', lineHeight: '1.6' }}>
            {message}
          </p>

          {/* Show misplaced items if any */}
          {misplacedItems && (misplacedItems.prosActuallyCons?.length > 0 || misplacedItems.consActuallyPros?.length > 0) && (
            <div 
              className="p-3 rounded-3 mb-3"
              style={{ 
                backgroundColor: '#fff5f5',
                border: '2px solid #feb2b2'
              }}
            >
              <strong className="text-danger d-block mb-2">⚠️ Items in wrong place:</strong>
              
              {misplacedItems.prosActuallyCons?.length > 0 && (
                <div className="mb-2">
                  <small className="text-danger fw-bold">These PROS are actually CONS:</small>
                  <ul className="mb-0 mt-1">
                    {misplacedItems.prosActuallyCons.map((item, idx) => (
                      <li key={idx} className="text-danger">{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {misplacedItems.consActuallyPros?.length > 0 && (
                <div>
                  <small className="text-success fw-bold">These CONS are actually PROS:</small>
                  <ul className="mb-0 mt-1">
                    {misplacedItems.consActuallyPros.map((item, idx) => (
                      <li key={idx} className="text-success">{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          
          {/* Suggestion box */}
          {suggestion && (
            <div 
              className="p-3 rounded-3 mb-4"
              style={{ 
                backgroundColor: '#f0f9ff',
                borderLeft: '4px solid #3b82f6'
              }}
            >
              <div className="d-flex align-items-start mb-2">
                <span className="fs-5 me-2">💡</span>
                <div className="flex-grow-1">
                  <strong style={{ color: '#2563eb' }}>How to fix this:</strong>
                  <p className="mb-0 mt-2" style={{ color: '#1e40af' }}>{suggestion}</p>
                </div>
              </div>
            </div>
          )}

          {/* Tips based on issue type */}
          <div 
            className="p-3 rounded-3 mb-4"
            style={{ 
              backgroundColor: '#fefce8',
              border: '1px solid #fde047'
            }}
          >
            <div className="d-flex align-items-start">
              <span className="me-2">💭</span>
              <div className="flex-grow-1">
                <strong style={{ color: '#854d0e' }}>Remember:</strong>
                <ul className="mb-0 mt-2 ps-3" style={{ color: '#713f12' }}>
                  {issue === 'reversed' || issue === 'misplaced' ? (
                    <>
                      <li><strong>PROS</strong> = Good things, advantages, benefits ✅</li>
                      <li><strong>CONS</strong> = Bad things, disadvantages, risks ❌</li>
                    </>
                  ) : issue === 'nonsense' ? (
                    <>
                      <li>Use complete words and sentences</li>
                      <li>Describe real situations and factors</li>
                    </>
                  ) : (
                    <>
                      <li>Focus on meaningful life decisions</li>
                      <li>Think about choices with real consequences</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>

          {/* Action button */}
          <div className="d-flex justify-content-end gap-2">
            <button 
              className="btn px-4 py-2 fw-bold"
              style={{ 
                background: getGradient(), 
                border: 'none',
                color: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
              }}
              onClick={onClose}
            >
              Got it! I'll fix this
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounceIn {
          0% {
            opacity: 0;
            transform: scale(0.3) translateY(-50px);
          }
          50% {
            transform: scale(1.05);
          }
          70% {
            transform: scale(0.9);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default ValidationPopup;
