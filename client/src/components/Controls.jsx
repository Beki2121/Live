import React from 'react';

const Controls = ({ onNext }) => {
  return (
    <div className="controls-container">
      <button onClick={onNext} className="controls-next">Next</button>
      {/* Future: Mute, Camera toggle, Report */}
    </div>
  );
};

export default Controls; 