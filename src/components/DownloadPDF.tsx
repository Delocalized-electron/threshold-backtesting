import React from 'react';
import { Printer } from 'lucide-react';
import { KeyButton } from './Key';

const DownloadPDF: React.FC = () => {
  const handlePrint = () => {
    // Use browser's native print functionality which handles modern CSS properly
    window.print();
  };

  return (
    <div className="print-bar no-print">
      <span>Use your browser's print dialog (Ctrl/Cmd + P) to save as PDF</span>
      <KeyButton className="key-main key-print" onClick={handlePrint}>
        <Printer aria-hidden="true" />
        Print / Save as PDF
      </KeyButton>
    </div>
  );
};

export default DownloadPDF;
