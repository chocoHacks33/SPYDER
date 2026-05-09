
import React from 'react';
import { AnalysisResult } from '../types';

interface AnalysisPanelProps {
  result: AnalysisResult;
}

const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ result }) => {
  return (
    <div className="terminal-panel p-6 border border-[#00ff41]/50">
      <h2 className="text-sm font-bold mb-6 flex items-center gap-2 border-b border-[#00ff41]/20 pb-4 text-[#00ff41]">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
        DATA_INTELLIGENCE_REPORT
      </h2>
      
      <div className="space-y-8">
        <div>
          <h3 className="text-[10px] font-bold text-[#00ff41]/50 uppercase tracking-[0.2em] mb-3">Target Description</h3>
          <p className="text-[#00ff41] leading-relaxed text-sm font-mono whitespace-pre-wrap">
            {result.description}
          </p>
        </div>

        <div>
          <h3 className="text-[10px] font-bold text-[#00ff41]/50 uppercase tracking-[0.2em] mb-3">Detected Components</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {result.features.map((feature, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[#00ff41] text-[11px] bg-[#00ff41]/5 p-3 border border-[#00ff41]/10 font-mono">
                <span className="text-[#00ff41]/40">[{String(idx + 1).padStart(2, '0')}]</span>
                <span>{feature.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisPanel;
