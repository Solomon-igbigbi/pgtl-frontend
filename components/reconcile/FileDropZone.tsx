'use client';

import { useRef, useState, DragEvent } from 'react';

interface Props {
  label: string;
  file: File | null;
  onFile: (f: File) => void;
  disabled?: boolean;
}

export function FileDropZone({ label, file, onFile, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.name.endsWith('.csv')) onFile(dropped);
  };

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`
        relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 cursor-pointer transition-all
        ${dragging ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-white hover:border-blue-300 hover:bg-gray-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${file ? 'border-green-400 bg-green-50' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        disabled={disabled}
      />
      <div className="text-3xl mb-3">{file ? '✅' : '📄'}</div>
      <p className="font-semibold text-gray-700">{label}</p>
      {file ? (
        <p className="text-sm text-green-700 mt-1 font-medium truncate max-w-full px-2">
          {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
        </p>
      ) : (
        <p className="text-sm text-gray-400 mt-1">Drop a CSV file or click to browse</p>
      )}
    </div>
  );
}
