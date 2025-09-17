import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMusic,
  faGem,
  faVolumeUp,
  faWaveSquare,
  faCompressAlt,
  faFileWaveform
} from "@fortawesome/free-solid-svg-icons";

const AudioTools = () => {
  const tools = [
    { id: 1, name: "Audio Converter", icon: faMusic, description: "Convert between audio formats" },
    { id: 2, name: "Volume Normalizer", icon: faVolumeUp, description: "Normalize audio levels" },
    { id: 3, name: "Spectrum Analyzer", icon: faWaveSquare, description: "Analyze frequency spectrum" },
    { id: 4, name: "Audio Compressor", icon: faCompressAlt, description: "Dynamic range compression" },
    { id: 5, name: "Equalizer", icon: faFileWaveform, description: "Frequency equalization" },
    { id: 6, name: "Noise Gate", icon: faWaveSquare, description: "Remove background noise" },
  ];

  return (
    <div className="flex flex-col w-full h-full gap-6 p-2">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-4 mb-2">
          <FontAwesomeIcon icon={faMusic} className="text-4xl text-cyan-300 animate-float" />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Audio Tools
          </h2>
          <FontAwesomeIcon icon={faGem} className="text-4xl text-cyan-300" />
        </div>
        <p className="text-cyan-300/80">Professional audio processing utilities</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <div key={tool.id} className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20 hover:border-cyan-400/50 transition-all transform hover:scale-105 cursor-pointer">
            <div className="text-center">
              <div className="p-4 bg-cyan-500/20 rounded-2xl inline-block mb-4">
                <FontAwesomeIcon icon={tool.icon} className="text-3xl text-cyan-400" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{tool.name}</h3>
              <p className="text-sm text-cyan-300 mb-4">{tool.description}</p>
              <button className="px-4 py-2 bg-cyan-500/30 hover:bg-cyan-500/40 text-cyan-200 rounded-xl border border-cyan-500/50 transition-all">
                Open Tool
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AudioTools;
