
import React, { useState, useEffect, useCallback, useRef } from 'react';
import VideoUploader from './components/VideoUploader';
import AnalysisPanel from './components/AnalysisPanel';
import DemoViewer from './components/DemoViewer';
import { ProcessingState, AnalysisResult, AnalysisBlueprint } from './types';
import { analyzeUIToJson, generateHtmlFromJson, combineSpecs } from './services/geminiService';

const STORAGE_KEY = 'spyder_hacked_projects';

const App: React.FC = () => {
  const [projects, setProjects] = useState<AnalysisResult[]>([]);
  const [showUploader, setShowUploader] = useState(false);
  const [activeDemo, setActiveDemo] = useState<AnalysisResult | null>(null);
  const analysisStateRef = useRef<{ inFlight: boolean; lastUrl: string | null }>({
    inFlight: false,
    lastUrl: null,
  });
  
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState<ProcessingState>({
    isAnalyzing: false,
    progress: 0,
    status: 'SYS_IDLE',
  });

  // Load projects from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setProjects(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved projects", e);
      }
    }
  }, []);

  useEffect(() => {
    if (videoFile) {
      const url = URL.createObjectURL(videoFile);
      setVideoUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [videoFile]);

  const extractFramesAndThumb = async (videoElement: HTMLVideoElement): Promise<{ frames: string[], thumbnail: string }> => {
    return new Promise((resolve) => {
      const frames: string[] = [];
      let thumbnail = '';
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const duration = videoElement.duration;
      const frameCount = 8;
      const interval = duration / frameCount;
      let currentFrame = 0;

      videoElement.pause();

      const capture = () => {
        if (currentFrame < frameCount && ctx) {
          videoElement.currentTime = currentFrame * interval;
          const onSeeked = () => {
            canvas.width = videoElement.videoWidth;
            canvas.height = videoElement.videoHeight;
            ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
            const data = canvas.toDataURL('image/jpeg', 0.8);
            frames.push(data);
            if (currentFrame === Math.floor(frameCount / 2)) {
              thumbnail = data;
            }
            currentFrame++;
            videoElement.removeEventListener('seeked', onSeeked);
            capture();
          };
          videoElement.addEventListener('seeked', onSeeked);
        } else {
          resolve({ frames, thumbnail: thumbnail || frames[0] });
        }
      };
      capture();
    });
  };

  const startAnalysis = useCallback(async (urlToAnalyze: string) => {
    if (!urlToAnalyze) return;

    setProcessing({ isAnalyzing: true, progress: 10, status: 'BUFFERING_TARGET...' });
    
    try {
      const tempVideo = document.createElement('video');
      tempVideo.src = urlToAnalyze;
      tempVideo.muted = true;
      await tempVideo.play();
      
      const { frames, thumbnail } = await extractFramesAndThumb(tempVideo);
      tempVideo.pause();

      setProcessing({ isAnalyzing: true, progress: 40, status: 'EXTRACTING_UI_MAP...' });
      
      const analysisId = crypto.randomUUID();
      const analysisJson = await analyzeUIToJson(frames, (status) => {
        setProcessing(prev => ({ ...prev, status: status.toUpperCase().replace(/\s+/g, '_') }));
      });

      setProcessing({ isAnalyzing: true, progress: 70, status: 'SYNTHESIZING_HTML...' });

      const recreatedCode = await generateHtmlFromJson(analysisJson, (status) => {
        setProcessing(prev => ({ ...prev, status: status.toUpperCase().replace(/\s+/g, '_') }));
      });

      const newProject: AnalysisResult = {
        id: analysisId,
        title: analysisJson.title || 'UNKNOWN_RECON',
        description: analysisJson.description || 'No description available.',
        features: analysisJson.features || [],
        recreatedCode: recreatedCode || '',
        uiSpec: analysisJson.uiSpec,
        thumbnail,
        timestamp: Date.now()
      };

      setProjects(prevProjects => {
        const updatedProjects = [newProject, ...prevProjects];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProjects));
        return updatedProjects;
      });

      setProcessing({ isAnalyzing: false, progress: 100, status: 'INFILTRATION_COMPLETE' });
      
      // Auto-hide uploader and reset states after a short delay
      setTimeout(() => {
        setShowUploader(false);
        setVideoFile(null);
        setVideoUrl(null);
      }, 2000);

    } catch (error: any) {
      setProcessing({ 
        isAnalyzing: false, 
        progress: 0, 
        status: 'ANALYSIS_ABORTED',
        error: error.message || 'ERR_LINK_SEVERED'
      });
    }
  }, [projects]);

  useEffect(() => {
    if (!videoUrl || processing.isAnalyzing) return;
    if (analysisStateRef.current.inFlight || analysisStateRef.current.lastUrl === videoUrl) return;

    analysisStateRef.current.inFlight = true;
    analysisStateRef.current.lastUrl = videoUrl;
    startAnalysis(videoUrl).finally(() => {
      analysisStateRef.current.inFlight = false;
    });
  }, [videoUrl, processing.isAnalyzing, startAnalysis]);

  const combineAllProjects = async () => {
    if (projects.length < 2) {
      alert("NEED_MORE_DATA: At least 2 projects required for fusion.");
      return;
    }
    
    setProcessing({ isAnalyzing: true, progress: 10, status: 'INITIATING_FUSION_PROTOCOL...' });

    try {
      const combinedSpec = await combineSpecs(projects, (status) => {
         setProcessing(prev => ({ ...prev, status: status.toUpperCase().replace(/\s+/g, '_') }));
      });
      
      setProcessing(prev => ({ ...prev, progress: 50, status: 'SYNTHESIZING_MEGA_CONSTRUCT...' }));

      const recreatedCode = await generateHtmlFromJson(combinedSpec, (status) => {
        setProcessing(prev => ({ ...prev, status: status.toUpperCase().replace(/\s+/g, '_') }));
      });

      const analysisId = crypto.randomUUID();
      const newProject: AnalysisResult = {
        id: analysisId,
        title: combinedSpec.title,
        description: combinedSpec.description,
        features: combinedSpec.features,
        recreatedCode: recreatedCode,
        uiSpec: combinedSpec.uiSpec,
        thumbnail: projects[0]?.thumbnail || '', 
        timestamp: Date.now()
      };
      
      setProjects(prevProjects => {
        const updatedProjects = [newProject, ...prevProjects];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProjects));
        return updatedProjects;
      });

      setProcessing({ isAnalyzing: false, progress: 100, status: 'FUSION_COMPLETE' });
      setActiveDemo(newProject); 

    } catch (error: any) {
      setProcessing({ 
        isAnalyzing: false, 
        progress: 0, 
        status: 'FUSION_FAILED',
        error: error.message || 'UNKNOWN_ERROR'
      });
    }
  };

  const deleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("CONFIRM DELETION: Are you sure you want to purge this target?")) {
      setProjects(prev => {
        const updated = prev.filter(p => p.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-7xl mx-auto space-y-8 relative z-10">
      {activeDemo && <DemoViewer project={activeDemo} onClose={() => setActiveDemo(null)} />}

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#00ff41] pb-6 mb-12">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-3">
            <span className="text-[#00ff41] animate-pulse">●</span>
            SPYDER_v2.0
          </h1>
          <p className="text-[#00ff41]/60 text-[10px] uppercase tracking-[0.4em] font-light">
            REMOTE_HACK_GALLERY // DATABASE: {projects.length} RECORDS
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setShowUploader(!showUploader)}
            className={`btn-matrix px-6 py-2 text-xs font-bold transition-all ${showUploader ? 'bg-[#00ff41] text-black' : ''}`}
          >
            {showUploader ? 'CLOSE_TERMINAL' : 'UPLOAD_SPYWARE'}
          </button>
        </div>
      </header>

      {/* Uploader Modal / Section */}
      {showUploader && (
        <section className="animate-in fade-in slide-in-from-top-4 duration-500 space-y-6 mb-12 border-b border-[#00ff41]/20 pb-12">
           <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <span className="text-[#00ff41]">[</span> INJECTION_PORT <span className="text-[#00ff41]">]</span>
              </h2>
              {processing.isAnalyzing && (
                <span className="text-[10px] bg-[#00ff41]/20 px-2 py-1 border border-[#00ff41]/40 animate-pulse text-[#00ff41]">
                  DECODING_ACTIVE
                </span>
              )}
            </div>
            
            <div className="max-w-2xl mx-auto w-full">
                <div className="terminal-panel p-2">
                   <VideoUploader onVideoSelect={setVideoFile} videoUrl={videoUrl} />
                </div>

                {processing.isAnalyzing && (
                  <div className="terminal-panel p-6 mt-6 border-l-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[#00ff41] text-xs font-bold tracking-widest">{processing.status}</span>
                      <span className="text-[#00ff41] text-xs font-mono">{processing.progress}%</span>
                    </div>
                    <div className="h-1 w-full bg-[#00ff41]/10 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#00ff41] shadow-[0_0_10px_#00ff41] transition-all duration-300"
                        style={{ width: `${processing.progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {processing.error && (
                  <div className="border border-red-500 bg-red-900/10 p-4 mt-4 text-red-500 font-mono text-xs">
                    <p className="font-bold uppercase">CRITICAL_FAIL: {processing.error}</p>
                  </div>
                )}
            </div>
        </section>
      )}

      {/* Gallery View */}
      <section className="space-y-8">
        <div className="flex items-center gap-4">
            <h2 className="text-sm font-bold text-[#00ff41] tracking-[0.3em] uppercase">
                Compromised_Targets_Gallery
            </h2>
            <div className="flex-1 h-px bg-[#00ff41]/10" />
        </div>

        {projects.length === 0 ? (
          <div className="h-[400px] terminal-panel flex flex-col items-center justify-center border-dashed border-[#00ff41]/20 group">
             <div className="w-16 h-16 rounded-full border border-[#00ff41]/20 flex items-center justify-center mb-6 group-hover:border-[#00ff41]/50 transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#00ff41" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="opacity-40"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><path d="m14.5 9-5 5"/><path d="m9.5 9 5 5"/></svg>
             </div>
             <p className="font-mono text-[10px] text-[#00ff41]/30 tracking-[0.5em] uppercase">No intelligence gathered</p>
             <button 
                onClick={() => setShowUploader(true)}
                className="mt-6 text-[10px] text-[#00ff41] underline hover:no-underline font-mono uppercase"
             >
                Initialize first hack session
             </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project) => (
              <div 
                key={project.id} 
                className="terminal-panel group overflow-hidden cursor-pointer hover:border-[#00ff41] transition-all flex flex-col"
                onClick={() => setActiveDemo(project)}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video overflow-hidden border-b border-[#00ff41]/20">
                   <img 
                     src={project.thumbnail} 
                     alt={project.title} 
                     className="w-full h-full object-cover filter grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500 opacity-60 group-hover:opacity-100"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent opacity-80" />
                   <div className="absolute top-2 left-2 flex gap-1">
                      <span className="text-[8px] bg-[#00ff41] text-black font-bold px-1 py-0.5">TARGET_RECON</span>
                   </div>
                   <div className="absolute top-2 right-2 z-10">
                      <button 
                          onClick={(e) => deleteProject(project.id, e)}
                          className="bg-black/80 hover:bg-red-900/80 text-red-500 border border-red-500/50 p-1.5 rounded-sm transition-all opacity-0 group-hover:opacity-100"
                          title="DELETE_TARGET"
                      >
                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                      </button>
                   </div>
                   <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end">
                      <div className="text-[10px] font-mono text-[#00ff41] opacity-70">
                         {new Date(project.timestamp).toLocaleDateString()}
                      </div>
                      <div className="w-8 h-8 rounded-full border border-[#00ff41]/50 flex items-center justify-center text-[#00ff41] group-hover:bg-[#00ff41] group-hover:text-black transition-all">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                      </div>
                   </div>
                </div>

                {/* Info */}
                <div className="p-4 space-y-2 flex-1 flex flex-col">
                  <h3 className="text-[#00ff41] font-bold text-sm tracking-tight group-hover:underline">
                    {project.title.toUpperCase()}
                  </h3>
                  <p className="text-[#00ff41]/50 text-[11px] leading-relaxed line-clamp-2 font-mono flex-1">
                    {project.description}
                  </p>
                  <div className="pt-4 flex flex-wrap gap-1">
                    {project.features.slice(0, 3).map((f, idx) => (
                      <span key={idx} className="text-[8px] border border-[#00ff41]/20 px-1.5 py-0.5 text-[#00ff41]/40 uppercase">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Fusion Control */}
      {projects.length > 0 && (
        <div className="flex justify-center mt-12 mb-8">
           <button
             onClick={combineAllProjects}
             disabled={processing.isAnalyzing || projects.length < 2}
             className={`px-8 py-4 font-bold tracking-widest uppercase border transition-all flex items-center gap-3 ${
                projects.length < 2 
                  ? 'border-[#00ff41]/30 text-[#00ff41]/30 cursor-not-allowed'
                  : 'border-[#00ff41] text-[#00ff41] hover:bg-[#00ff41] hover:text-black shadow-[0_0_20px_rgba(0,255,65,0.2)] hover:shadow-[0_0_40px_rgba(0,255,65,0.6)]'
             }`}
           >
             {processing.isAnalyzing ? (
               <>
                 <span className="animate-spin">⟳</span> PROCESSING_FUSION...
               </>
             ) : (
               <>
                 <span>⚡</span> COMBINE_ALL_NODES
               </>
             )}
           </button>
        </div>
      )}

      <footer className="mt-20 border-t border-[#00ff41]/10 pt-10 pb-20 text-center">
        <div className="text-[10px] text-[#00ff41]/30 font-mono tracking-widest uppercase mb-2">
          Secure Terminal Connection // Database Node_771
        </div>
        <div className="text-[12px] text-[#00ff41]/50 font-mono">
          &copy; 2025 SPYDER // END_TRANSMISSION
        </div>
      </footer>
    </div>
  );
};

export default App;
