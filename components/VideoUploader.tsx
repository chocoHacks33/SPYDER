
import React, { useRef, useState } from 'react';

interface VideoUploaderProps {
  onVideoSelect: (file: File) => void;
  videoUrl: string | null;
}

const VideoUploader: React.FC<VideoUploaderProps> = ({ onVideoSelect, videoUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onVideoSelect(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onVideoSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full h-full">
      {!videoUrl ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`cursor-pointer border-2 border-dashed rounded-none p-12 transition-all flex flex-col items-center justify-center gap-4 group ${
            isDragging ? 'border-[#00ff41] bg-[#00ff41]/10' : 'border-[#00ff41]/30 hover:border-[#00ff41] bg-black/40'
          }`}
        >
          <div className="text-[#00ff41] opacity-50 group-hover:opacity-100 transition-opacity">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>
          </div>
          <div className="text-center">
            <p className="text-sm font-bold tracking-widest text-[#00ff41]">UPLOAD_INTEL</p>
            <p className="text-[#00ff41]/40 text-[10px] mt-1 uppercase">Drop video payload for decryption</p>
          </div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="video/*"
            className="hidden"
          />
        </div>
      ) : (
        <div className="relative overflow-hidden bg-black aspect-video border border-[#00ff41]/30">
          <video src={videoUrl} controls className="w-full h-full object-contain filter grayscale contrast-125 brightness-110" />
          <div className="absolute top-2 left-2 bg-[#00ff41] text-black text-[8px] font-bold px-1 py-0.5">REC_BUFFER_01</div>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="absolute top-2 right-2 btn-matrix p-1.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default VideoUploader;
