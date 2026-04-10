import React from 'react';

const AnalysisResult = ({ analysis, question, onReset }) => {
  const getConfidenceColor = (confidence) => {
    if (confidence >= 70) return 'success';
    if (confidence >= 40) return 'warning';
    return 'danger';
  };

  return (
    <div className="fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4 className="mb-0">"{question}"</h4>
        <button className="btn btn-outline-primary btn-sm" onClick={onReset}>
          New Decision
        </button>
      </div>

      <div className="card text-center mb-4 shadow" style={{ borderColor: analysis.color }}>
        <div className="card-body">
          <span 
            className="badge mb-3 p-2" 
            style={{ backgroundColor: analysis.color, fontSize: '1rem' }}
          >
            {analysis.recommendation}
          </span>
          <h2 className="display-4 fw-bold" style={{ color: analysis.color }}>
            {analysis.decision}
          </h2>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="text-muted mb-3">Confidence</h6>
              <h3 className="mb-3">{analysis.confidence}%</h3>
              <div className="progress" style={{ height: '10px' }}>
                <div 
                  className={`progress-bar bg-${getConfidenceColor(analysis.confidence)}`}
                  style={{ width: `${analysis.confidence}%` }}
                />
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <div className="card h-100">
            <div className="card-body">
              <h6 className="text-muted mb-3">Net Score</h6>
              <h3 className={analysis.netScore > 0 ? 'text-success' : 'text-danger'}>
                {analysis.netScore > 0 ? '+' : ''}{analysis.netScore}
              </h3>
              <small className="text-muted">
                Based on {analysis.stats.totalPros + analysis.stats.totalCons} factors
              </small>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card h-100 bg-light">
            <div className="card-body">
              <div className="d-flex align-items-center mb-2">
                <span className="fs-3 me-2">🧠</span>
                <h5 className="mb-0">Emotional Bias</h5>
              </div>
              <p className="mb-0">{analysis.bias.message}</p>
            </div>
          </div>
        </div>
        <div className="col-md-6 mb-3">
          <div className="card h-100 bg-light">
            <div className="card-body">
              <div className="d-flex align-items-center mb-2">
                <span className="fs-3 me-2">🔮</span>
                <h5 className="mb-0">Future Regret</h5>
              </div>
              <p className="mb-0">{analysis.regret.message}</p>
            </div>
          </div>
        </div>
      </div>

      {analysis.insights.length > 0 && (
        <div className="card mb-4">
          <div className="card-body">
            <h5 className="card-title mb-3">Insights</h5>
            <div className="list-group list-group-flush">
              {analysis.insights.map((insight, index) => (
                <div key={index} className="list-group-item bg-transparent px-0">
                  {insight}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="card bg-light">
        <div className="card-body">
          <div className="row text-center">
            <div className="col-6">
              <h6 className="text-muted">Pros</h6>
              <h3 className="text-success">{analysis.stats.totalPros}</h3>
              <small className="text-muted">Score: +{analysis.stats.proScore}</small>
            </div>
            <div className="col-6">
              <h6 className="text-muted">Cons</h6>
              <h3 className="text-danger">{analysis.stats.totalCons}</h3>
              <small className="text-muted">Score: -{analysis.stats.conScore}</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;