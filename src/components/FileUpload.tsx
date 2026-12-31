import React from 'react';
import { Upload } from 'lucide-react';

interface FileUploadProps {
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  return (
    <label className="upload">
      <input type="file" className="sr-only" accept=".csv" onChange={onFileUpload} />
      <Upload aria-hidden="true" />
      <strong>Click to choose a file</strong>
      <span>CSV file with stock data</span>
    </label>
  );
};

export default FileUpload;
