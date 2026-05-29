import React from 'react';
import { Printer } from 'lucide-react';

const DownloadPDF: React.FC = () => {
  const handlePrint = () => {
    // Use browser's native print functionality which handles modern CSS properly
    window.print();
  };

  return (
    <div className="flex gap-2">
      
      <div className="text-sm text-gray-600 flex items-center print:hidden">
        <span>Use your browser's print dialog (Ctrl/Cmd + P) to save as PDF</span>
      </div>
      <button
        onClick={handlePrint}
        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition shadow-md print:hidden"
      >
        <Printer className="w-5 h-5" />
        Print / Save as PDF
      </button>
    </div>
  );
};

export default DownloadPDF;
