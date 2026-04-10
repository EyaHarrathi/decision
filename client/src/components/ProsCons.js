import React from 'react';
import ImportanceSlider from './ImportanceSlider';

const ProsCons = ({ 
  type, 
  items, 
  newItem, 
  setNewItem, 
  newImportance, 
  setNewImportance,
  onAdd,
  onRemove,
  onUpdateImportance 
}) => {
  const isPro = type === 'pro';
  const bgClass = isPro ? 'bg-success bg-opacity-10' : 'bg-danger bg-opacity-10';
  const borderClass = isPro ? 'border-success' : 'border-danger';
  const textClass = isPro ? 'text-success' : 'text-danger';
  const icon = isPro ? '👍' : '👎';

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <h5 className={`card-title ${textClass} mb-3`}>
          {icon} {isPro ? 'Pros' : 'Cons'}
        </h5>
        
        <div className="mb-4">
          <div className="input-group mb-2">
            <input
              type="text"
              className="form-control"
              placeholder={`Add a ${type}...`}
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && onAdd()}
            />
            <button 
              className={`btn ${isPro ? 'btn-success' : 'btn-danger'}`}
              onClick={onAdd}
            >
              Add
            </button>
          </div>
          <ImportanceSlider 
            value={newImportance}
            onChange={setNewImportance}
            label={`${isPro ? 'Pro' : 'Con'} importance`}
          />
        </div>

        <div className="list-group">
          {items.length === 0 ? (
            <div className="text-center text-muted py-3">
              No {type}s added yet
            </div>
          ) : (
            items.map(item => (
              <div 
                key={item.id} 
                className={`list-group-item ${bgClass} border-start ${borderClass} border-4 mb-2`}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div className="flex-grow-1 me-3">
                    <p className="mb-2">{item.text}</p>
                    <ImportanceSlider 
                      value={item.importance}
                      onChange={(val) => onUpdateImportance(item.id, type, val)}
                      label="Importance"
                    />
                  </div>
                  <button 
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => onRemove(item.id, type)}
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProsCons;