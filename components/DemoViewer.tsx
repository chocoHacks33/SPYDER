
import React from 'react';
import { AnalysisResult } from '../types';
import AnalysisPanel from './AnalysisPanel';

interface DemoViewerProps {
  project: AnalysisResult;
  onClose: () => void;
}

const DemoViewer: React.FC<DemoViewerProps> = ({ project, onClose }) => {
  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col">
      <header className="bg-black p-4 flex justify-between items-center h-16">
        <div className="flex items-center gap-4">
          <button 
            onClick={onClose}
            className="text-[#00ff41] hover:bg-[#00ff41]/10 px-3 py-1 text-xs font-mono transition-all"
          >
            &lt; TERMINATE_SESSION
          </button>
          <div>
            <h2 className="text-[#00ff41] font-bold text-sm tracking-widest uppercase">
              RECON_TARGET: {project.title}
            </h2>
            <p className="text-[#00ff41]/50 text-[10px] uppercase font-mono">
              Live Environment Simulation Active
            </p>
          </div>
        </div>
        <div className="flex gap-2">
           <div className="px-2 py-0.5 rounded text-[9px] text-[#00ff41]/40 font-mono">
              SANDBOX_MODE
           </div>
           <div className="px-2 py-0.5 rounded text-[9px] text-[#00ff41]/40 font-mono">
              PID: {project.id.slice(0, 8)}
           </div>
        </div>
      </header>
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4 p-4 bg-black">
        <div className="relative bg-white border border-[#00ff41]/20 shadow-2xl min-h-[60vh]">
          <iframe 
            title={project.title}
            srcDoc={project.recreatedCode}
            className="w-full h-full border-none"
            sandbox="allow-scripts allow-forms allow-modals"
          />
        </div>
        <div className="min-h-[60vh]">
          <AnalysisPanel result={project} />
        </div>
      </div>
    </div>
  );
};

export default DemoViewer;
