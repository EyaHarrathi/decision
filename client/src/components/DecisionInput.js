// import React, { useState } from 'react';
// import axios from 'axios';
// import ValidationPopup from './ValidationPopup';

// const API_URL = 'http://localhost:5000';

// const DecisionInput = ({ question, setQuestion, onValidated }) => {
//   const [isValidating, setIsValidating] = useState(false);
//   const [showValidation, setShowValidation] = useState(false);
//   const [validationMessage, setValidationMessage] = useState('');
//   const [validationSuggestion, setValidationSuggestion] = useState('');
//   const [validationType, setValidationType] = useState('nonsense');

//   const handleBlur = async () => {
//     if (!question.trim() || question.length < 5) return;

//     setIsValidating(true);
//     try {
//       const response = await axios.post(`${API_URL}/validate-decision`, {
//         question,
//         pros: [], // We can pass current pros/cons if needed
//         cons: []
//       });

//       if (!response.data.isValid) {
//         setValidationMessage(response.data.message);
//         setValidationSuggestion(response.data.suggestion || '');
//         // Determine type based on message content
//         if (response.data.message.toLowerCase().includes('joke')) {
//           setValidationType('joke');
//         } else if (response.data.message.toLowerCase().includes('trivial')) {
//           setValidationType('trivial');
//         } else {
//           setValidationType('nonsense');
//         }
//         setShowValidation(true);
//       } else {
//         // Valid decision - notify parent
//         onValidated?.(true);
//       }
//     } catch (error) {
//       console.error('Validation error:', error);
//     }
//     setIsValidating(false);
//   };

//   const handleClosePopup = () => {
//     setShowValidation(false);
//     // Optionally clear the input or let user modify
//   };

//   return (
//     <>
//       <div className="mb-4">
//         <label className="form-label fw-bold">
//           What's your decision?
//           {isValidating && (
//             <span className="ms-2">
//               <span className="spinner-border spinner-border-sm text-primary" />
//             </span>
//           )}
//         </label>
//         <input
//           type="text"
//           className="form-control form-control-lg"
//           placeholder="e.g., Should I quit my job to start a business?"
//           value={question}
//           onChange={(e) => setQuestion(e.target.value)}
//           onBlur={handleBlur}
//           disabled={isValidating}
//         />
//         <small className="text-muted mt-2 d-block">
//           🤔 Make sure it's a real decision that matters to you
//         </small>
//       </div>

//       <ValidationPopup 
//         show={showValidation}
//         onClose={handleClosePopup}
//         message={validationMessage}
//         suggestion={validationSuggestion}
//         type={validationType}
//       />
//     </>
//   );
// };

// export default DecisionInput;
import React from 'react';

const DecisionInput = ({ question, setQuestion }) => {
  return (
    <div className="mb-4">
      <label className="form-label fw-bold">
        What's your decision?
      </label>
      <input
        type="text"
        className="form-control form-control-lg"
        placeholder="e.g., Should I quit my job to start a business?"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
      />
      <small className="text-muted mt-2 d-block">
        🤔 Make sure it's a real decision that matters to you
      </small>
    </div>
  );
};

export default DecisionInput;