import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faPause,
  faMicrophone,
  faVolumeUp,
  faGem,
  faRocket,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";

const Realtime = () => {
  const [isLive, setIsLive] = useState(false);

  return (
    <div className="flex flex-col w-full h-full gap-6 p-2">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-4 mb-2">
          <FontAwesomeIcon icon={faRocket} className="text-4xl text-cyan-300 animate-float" />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Real-time Conversion
          </h2>
          <FontAwesomeIcon icon={faGem} className="text-4xl text-cyan-300" />
        </div>
        <p className="text-cyan-300/80">Live voice conversion with ultra-low latency</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faMicrophone} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Live Input</h3>
          </div>
          
          <div className="text-center space-y-6">
            <button
              onClick={() => setIsLive(!isLive)}
              className={`w-32 h-32 rounded-full flex items-center justify-center text-4xl transition-all transform hover:scale-110 ${
                isLive 
                  ? 'bg-red-500/30 border-4 border-red-500 text-red-200 animate-pulse' 
                  : 'bg-green-500/30 border-4 border-green-500 text-green-200'
              }`}
            >
              <FontAwesomeIcon icon={isLive ? faPause : faPlay} />
            </button>
            <p className="text-white font-medium">
              {isLive ? 'Live Conversion Active' : 'Click to Start Live Conversion'}
            </p>
          </div>

          {/* Live Waveform */}
          <div className="bg-black/30 rounded-xl p-4 h-24 border border-cyan-500/20 mt-6">
            <div className="flex items-end justify-between h-full">
              {[...Array(40)].map((_, i) => (
                <div
                  key={i}
                  className="bg-gradient-to-t from-cyan-500 to-blue-400 w-1 rounded-full animate-waveform"
                  style={{
                    height: `${Math.random() * 80 + 10}%`,
                    animationDelay: `${i * 0.05}s`,
                    opacity: isLive ? 1 : 0.3,
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faSliders} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Real-time Settings</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-cyan-200">Buffer Size</label>
              <select className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white">
                <option>128 samples</option>
                <option>256 samples</option>
                <option>512 samples</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">Latency</span>
                <span className="text-cyan-300">12ms</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-200">CPU Usage</span>
                <span className="text-cyan-300">34%</span>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2">
                <div className="h-full bg-gradient-to-r from-green-500 to-yellow-500 rounded-full" style={{ width: '34%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Realtime;
