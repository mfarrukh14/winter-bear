import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faWaveSquare,
  faUpload,
  faPlay,
  faDownload,
  faChartLine,
  faSliders,
  faGem,
  faCog,
  faFilter,
} from "@fortawesome/free-solid-svg-icons";

const Preprocessing = () => {
  const [isProcessing, setIsProcessing] = useState(false);

  return (
    <div className="flex flex-col w-full h-full gap-6 p-2">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-4 mb-2">
          <FontAwesomeIcon icon={faWaveSquare} className="text-4xl text-cyan-300 animate-float" />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Audio Preprocessing
          </h2>
          <FontAwesomeIcon icon={faGem} className="text-4xl text-cyan-300" />
        </div>
        <p className="text-cyan-300/80">Prepare your audio data for training</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faUpload} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Audio Input</h3>
          </div>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-cyan-500/30 rounded-xl p-8 text-center">
              <FontAwesomeIcon icon={faUpload} className="text-4xl text-cyan-400 mb-4" />
              <p className="text-cyan-200">Drop audio files here for preprocessing</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button className="px-4 py-2 bg-blue-500/30 text-blue-200 rounded-xl border border-blue-500/50">
                <FontAwesomeIcon icon={faPlay} className="mr-2" />
                Process
              </button>
              <button className="px-4 py-2 bg-green-500/30 text-green-200 rounded-xl border border-green-500/50">
                <FontAwesomeIcon icon={faDownload} className="mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>

        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faSliders} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Processing Settings</h3>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-cyan-200">Sample Rate</label>
              <select className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white">
                <option>48 kHz</option>
                <option>44.1 kHz</option>
                <option>96 kHz</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-cyan-200">Bit Depth</label>
              <select className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white">
                <option>24-bit</option>
                <option>16-bit</option>
                <option>32-bit</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preprocessing;
