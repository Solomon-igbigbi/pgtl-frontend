'use client';

import { useRef, useState, DragEvent } from 'react';

interface Props {
  file: File | null;
  onFile: (f: File) => void;
  disabled?: boolean;
}

export function JsonUpload({ file, onFile, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.name.endsWith('.json')) onFile(dropped);
  };

  return (
    <div
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`
        flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-10 cursor-pointer transition-all
        ${dragging ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white hover:border-red-300 hover:bg-gray-50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${file ? 'border-green-400 bg-green-50' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        disabled={disabled}
      />
      <div className="text-4xl mb-4">{file ? '✅' : '📂'}</div>
      <p className="font-semibold text-gray-700 text-lg">
        {file ? file.name : 'Drop a JSON transaction file'}
      </p>
      {file ? (
        <p className="text-sm text-green-700 mt-1">
          {(file.size / 1024 / 1024).toFixed(2)} MB — ready to process
        </p>
      ) : (
        <p className="text-sm text-gray-400 mt-1">or click to browse (.json)</p>
      )}
    </div>
  );
}
