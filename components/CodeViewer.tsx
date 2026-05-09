
import React, { useState } from 'react';

interface CodeViewerProps {
  code: string;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group terminal-panel overflow-hidden">
      <div className="bg-[#00ff41]/10 px-4 py-2 border-b border-[#00ff41]/20 flex justify-between items-center">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full border border-[#00ff41]/50" />
          <div className="w-2.5 h-2.5 rounded-full border border-[#00ff41]/50" />
          <div className="w-2.5 h-2.5 rounded-full border border-[#00ff41]/50" />
        </div>
        <button 
          onClick={copyToClipboard}
          className="text-[10px] font-bold text-[#00ff41] hover:underline flex items-center gap-1.5"
        >
          {copied ? 'COPIED_TO_CLIPBOARD' : 'COPY_SOURCE'}
        </button>
      </div>
      <div className="bg-black/90 p-6 font-mono text-[11px] overflow-auto max-h-[600px] text-[#00ff41] custom-scrollbar">
        <pre className="whitespace-pre-wrap break-all opacity-90 leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};

export default CodeViewer;
