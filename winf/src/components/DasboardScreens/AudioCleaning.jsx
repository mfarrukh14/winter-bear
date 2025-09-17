import React, { useState, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBroom,
  faUpload,
  faPlay,
  faPause,
  faStop,
  faDownload,
  faWaveSquare,
  faVolumeUp,
  faMagic,
  faGem,
  faAdjust,
  faFilter,
  faCompressAlt,
  faSliders,
  faRocket,
  faMicrophone,
  faChartLine,
} from "@fortawesome/free-solid-svg-icons";

const AudioCleaning = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [activeTab, setActiveTab] = useState("denoise");
  const fileInputRef = useRef(null);

  const [settings, setSettings] = useState({
    denoise: {
      strength: 0.75,
      preserveVoice: 0.85,
      spectralGating: 0.5,
      wienerFilter: 0.3,
    },
    enhance: {
      clarity: 0.6,
      brightness: 0.4,
      warmth: 0.3,
      presence: 0.5,
    },
    normalize: {
      targetLUFS: -23,
      peakLimit: -1,
      dynamics: 0.7,
      gating: true,
    },
    restore: {
      clickRemoval: 0.8,
      crackleFix: 0.6,
      hissReduction: 0.7,
      breathReduction: 0.4,
    }
  });

  const presets = [
    { name: "Podcast", icon: faMicrophone, color: "blue" },
    { name: "Music", icon: faVolumeUp, color: "purple" },
    { name: "Speech", icon: faMicrophone, color: "green" },
    { name: "Broadcast", icon: faRocket, color: "red" },
    { name: "Studio", icon: faAdjust, color: "cyan" },
    { name: "Archive", icon: faBroom, color: "yellow" },
  ];

  const handleProcess = () => {
    setIsProcessing(true);
    setProcessingProgress(0);
    
    const interval = setInterval(() => {
      setProcessingProgress(prev => {
        if (prev >= 100) {
          setIsProcessing(false);
          clearInterval(interval);
          return 100;
        }
        return prev + Math.random() * 10;
      });
    }, 300);
  };

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const renderDenoiseTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Noise Reduction */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faFilter} />
            Noise Reduction
          </h4>
          
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Strength</span>
                <span className="text-cyan-300 font-mono">{(settings.denoise.strength * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.denoise.strength}
                onChange={(e) => updateSetting('denoise', 'strength', Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Voice Preservation</span>
                <span className="text-cyan-300 font-mono">{(settings.denoise.preserveVoice * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.denoise.preserveVoice}
                onChange={(e) => updateSetting('denoise', 'preserveVoice', Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Advanced Settings */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faAdjust} />
            Advanced
          </h4>
          
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Spectral Gating</span>
                <span className="text-cyan-300 font-mono">{(settings.denoise.spectralGating * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.denoise.spectralGating}
                onChange={(e) => updateSetting('denoise', 'spectralGating', Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Wiener Filter</span>
                <span className="text-cyan-300 font-mono">{(settings.denoise.wienerFilter * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.denoise.wienerFilter}
                onChange={(e) => updateSetting('denoise', 'wienerFilter', Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderEnhanceTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tonal Enhancement */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faSliders} />
            Tonal Enhancement
          </h4>
          
          <div className="space-y-3">
            {Object.entries(settings.enhance).map(([key, value]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-cyan-200 capitalize">{key}</span>
                  <span className="text-cyan-300 font-mono">{(value * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={value}
                  onChange={(e) => updateSetting('enhance', key, Number(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Visual EQ */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faWaveSquare} />
            Visual EQ
          </h4>
          
          <div className="bg-black/30 rounded-xl p-4 h-48 border border-cyan-500/20">
            <div className="flex items-end justify-between h-full gap-1">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="flex flex-col items-center justify-end h-full">
                  <div
                    className="bg-gradient-to-t from-cyan-500 to-blue-400 w-3 rounded-t cursor-pointer hover:from-cyan-400 hover:to-blue-300 transition-all"
                    style={{ height: `${20 + Math.random() * 60}%` }}
                  />
                  <div className="text-xs text-cyan-300 mt-1 transform rotate-45 origin-left">
                    {i < 10 ? `${(i + 1) * 100}` : `${(i - 9)}k`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderNormalizeTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Loudness */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faVolumeUp} />
            Loudness Standards
          </h4>
          
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Target LUFS</span>
                <span className="text-cyan-300 font-mono">{settings.normalize.targetLUFS} LUFS</span>
              </div>
              <input
                type="range"
                min="-30"
                max="-14"
                step="0.1"
                value={settings.normalize.targetLUFS}
                onChange={(e) => updateSetting('normalize', 'targetLUFS', Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Peak Limit</span>
                <span className="text-cyan-300 font-mono">{settings.normalize.peakLimit} dB</span>
              </div>
              <input
                type="range"
                min="-6"
                max="0"
                step="0.1"
                value={settings.normalize.peakLimit}
                onChange={(e) => updateSetting('normalize', 'peakLimit', Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Dynamics */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faCompressAlt} />
            Dynamics Control
          </h4>
          
          <div className="space-y-3">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Dynamics Range</span>
                <span className="text-cyan-300 font-mono">{(settings.normalize.dynamics * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={settings.normalize.dynamics}
                onChange={(e) => updateSetting('normalize', 'dynamics', Number(e.target.value))}
                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
              <input
                type="checkbox"
                checked={settings.normalize.gating}
                onChange={(e) => updateSetting('normalize', 'gating', e.target.checked)}
                className="w-4 h-4 text-cyan-500 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500"
              />
              <span className="text-cyan-200">Enable Gating</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRestoreTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Artifact Removal */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faBroom} />
            Artifact Removal
          </h4>
          
          <div className="space-y-3">
            {Object.entries(settings.restore).map(([key, value]) => (
              <div key={key} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-cyan-200">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </span>
                  <span className="text-cyan-300 font-mono">{(value * 100).toFixed(0)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={value}
                  onChange={(e) => updateSetting('restore', key, Number(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
            <FontAwesomeIcon icon={faWaveSquare} />
            Before/After Preview
          </h4>
          
          <div className="space-y-4">
            <div className="bg-black/30 rounded-xl p-4 h-20 border border-red-500/20">
              <div className="text-xs text-red-300 mb-2">Before (Original)</div>
              <div className="flex items-end justify-between h-full">
                {[...Array(30)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-t from-red-500 to-orange-400 w-1 rounded-full"
                    style={{ height: `${20 + Math.random() * 60}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="bg-black/30 rounded-xl p-4 h-20 border border-green-500/20">
              <div className="text-xs text-green-300 mb-2">After (Cleaned)</div>
              <div className="flex items-end justify-between h-full">
                {[...Array(30)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-gradient-to-t from-green-500 to-emerald-400 w-1 rounded-full"
                    style={{ height: `${30 + Math.random() * 40}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col w-full h-full gap-6 p-2">
      {/* Header */}
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-4 mb-2">
          <FontAwesomeIcon 
            icon={faBroom} 
            className="text-4xl text-cyan-300 animate-float" 
          />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Audio Cleaning Studio
          </h2>
          <FontAwesomeIcon 
            icon={faGem} 
            className="text-4xl text-cyan-300" 
          />
        </div>
        <p className="text-cyan-300/80">Professional audio restoration and enhancement</p>
      </div>

      {/* File Upload & Presets */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* File Upload */}
        <div className="lg:w-1/3 glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faUpload} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Audio Input</h3>
          </div>

          <div className="space-y-4">
            {/* Drop Zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-cyan-500/30 rounded-xl p-8 text-center hover:border-cyan-400/50 transition-all cursor-pointer bg-white/5"
            >
              <FontAwesomeIcon icon={faUpload} className="text-4xl text-cyan-400 mb-4" />
              <p className="text-cyan-200 mb-2">Drop your audio file here</p>
              <p className="text-sm text-cyan-300/60">WAV, MP3, FLAC, M4A supported</p>
              <p className="text-xs text-cyan-300/40 mt-2">Max size: 500MB</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
            />

            {/* Current File Info */}
            <div className="bg-white/5 rounded-xl p-4 border border-cyan-500/20">
              <h4 className="text-sm font-medium text-cyan-200 mb-3">Current File</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-cyan-300">File:</span>
                  <span className="text-white">vocal_sample.wav</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">Duration:</span>
                  <span className="text-white">3:24</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">Sample Rate:</span>
                  <span className="text-white">48 kHz</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cyan-300">Bit Depth:</span>
                  <span className="text-white">24-bit</span>
                </div>
              </div>
            </div>

            {/* Processing Controls */}
            <div className="space-y-3">
              <button
                onClick={handleProcess}
                disabled={isProcessing}
                className="w-full flex items-center justify-center gap-3 p-4 bg-gradient-to-r from-cyan-500/30 to-blue-500/30 hover:from-cyan-500/40 hover:to-blue-500/40 text-white rounded-xl font-bold transition-all transform hover:scale-105 disabled:opacity-50 border border-cyan-400/50"
              >
                <FontAwesomeIcon 
                  icon={faMagic} 
                  className={`${isProcessing ? 'animate-spin' : ''}`} 
                />
                {isProcessing ? 'Processing...' : 'Clean Audio'}
              </button>

              {isProcessing && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-cyan-200">Progress</span>
                    <span className="text-cyan-300 font-mono">{Math.round(processingProgress)}%</span>
                  </div>
                  <div className="w-full bg-gray-700/50 rounded-full h-2">
                    <div 
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-300 animate-pulse-glow"
                      style={{ width: `${processingProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/30 hover:bg-green-500/40 text-green-200 rounded-xl border border-green-500/50 transition-all"
                >
                  <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} />
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button className="px-3 py-2 bg-blue-500/30 hover:bg-blue-500/40 text-blue-200 rounded-xl border border-blue-500/50 transition-all">
                  <FontAwesomeIcon icon={faDownload} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div className="lg:w-2/3 glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faMagic} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Quick Presets</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {presets.map((preset) => (
              <button
                key={preset.name}
                className={`flex flex-col items-center justify-center p-6 rounded-2xl transition-all transform hover:scale-105 bg-${preset.color}-500/20 hover:bg-${preset.color}-500/30 border border-${preset.color}-500/50 text-${preset.color}-200`}
              >
                <FontAwesomeIcon icon={preset.icon} className="text-3xl mb-3" />
                <span className="font-medium">{preset.name}</span>
                <span className="text-xs opacity-70 mt-1">Optimized preset</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Controls */}
      <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
        <div className="flex items-center gap-3 mb-6">
          <FontAwesomeIcon icon={faAdjust} className="text-2xl text-cyan-400" />
          <h3 className="text-xl font-bold text-white">Audio Processing Controls</h3>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: "denoise", label: "Denoise", icon: faFilter },
            { id: "enhance", label: "Enhance", icon: faChartLine },
            { id: "normalize", label: "Normalize", icon: faVolumeUp },
            { id: "restore", label: "Restore", icon: faBroom },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400'
                  : 'bg-white/5 text-cyan-300 hover:bg-white/10 border border-gray-500/30'
              }`}
            >
              <FontAwesomeIcon icon={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[300px]">
          {activeTab === "denoise" && renderDenoiseTab()}
          {activeTab === "enhance" && renderEnhanceTab()}
          {activeTab === "normalize" && renderNormalizeTab()}
          {activeTab === "restore" && renderRestoreTab()}
        </div>
      </div>
    </div>
  );
};

export default AudioCleaning;
