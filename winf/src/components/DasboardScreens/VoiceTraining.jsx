import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faPause,
  faStop,
  faUpload,
  faMicrophone,
  faWaveSquare,
  faChartLine,
  faCog,
  faDownload,
  faEye,
  faRobot,
  faGem,
  faVolumeUp,
  faRefresh,
} from "@fortawesome/free-solid-svg-icons";

const VoiceTraining = () => {
  const [isTraining, setIsTraining] = useState(false);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(0.847);
  const [audioFiles, setAudioFiles] = useState(127);
  const [modelName, setModelName] = useState("winter_voice_v1");

  // Simulate training progress
  useEffect(() => {
    let interval;
    if (isTraining) {
      interval = setInterval(() => {
        setTrainingProgress(prev => {
          if (prev >= 100) {
            setIsTraining(false);
            return 100;
          }
          return prev + Math.random() * 2;
        });
        setEpoch(prev => prev + 1);
        setLoss(prev => Math.max(0.001, prev - Math.random() * 0.01));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTraining]);

  const trainingData = [
    { epoch: 0, loss: 1.2, accuracy: 0.65 },
    { epoch: 50, loss: 0.8, accuracy: 0.78 },
    { epoch: 100, loss: 0.6, accuracy: 0.85 },
    { epoch: 150, loss: 0.45, accuracy: 0.89 },
    { epoch: 200, loss: 0.32, accuracy: 0.92 },
    { epoch: 250, loss: 0.25, accuracy: 0.94 },
  ];

  return (
    <div className="grid grid-cols-12 gap-6 h-full">
      
      {/* Left Column - Training Controls */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        
        {/* Training Control Panel */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <FontAwesomeIcon icon={faRobot} className="text-lg text-cyan-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Training Control</h3>
          </div>

          <div className="space-y-4">
            {/* Model Name Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-300">Model Name</label>
              <input
                type="text"
                value={modelName}
                onChange={(e) => setModelName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20 transition-all"
                placeholder="Enter model name..."
              />
            </div>

            {/* Training Parameters */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Batch Size</label>
                <select className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-cyan-400">
                  <option value="8">8</option>
                  <option value="16">16</option>
                  <option value="32">32</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Learning Rate</label>
                <input
                  type="number"
                  step="0.0001"
                  defaultValue="0.0002"
                  className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Total Epochs</label>
                <input
                  type="number"
                  defaultValue="300"
                  className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-300">Save Frequency</label>
                <input
                  type="number"
                  defaultValue="50"
                  className="w-full px-3 py-2 bg-gray-700/50 border border-gray-600/50 rounded-lg text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Control Buttons */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsTraining(!isTraining)}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium transition-all ${
                  isTraining 
                    ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/50' 
                    : 'bg-green-500/20 hover:bg-green-500/30 text-green-300 border border-green-500/50'
                }`}
              >
                <FontAwesomeIcon icon={isTraining ? faPause : faPlay} />
                {isTraining ? 'Pause' : 'Start'}
              </button>
              <button className="px-4 py-3 bg-gray-600/30 hover:bg-gray-600/40 text-gray-300 rounded-lg border border-gray-600/50 transition-all">
                <FontAwesomeIcon icon={faStop} />
              </button>
            </div>
          </div>
        </div>

        {/* Dataset Info */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <FontAwesomeIcon icon={faUpload} className="text-lg text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Dataset</h3>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-lg">
              <span className="text-gray-300">Audio Files</span>
              <span className="text-white font-mono">{audioFiles}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-lg">
              <span className="text-gray-300">Total Duration</span>
              <span className="text-white font-mono">2h 47m</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-700/30 rounded-lg">
              <span className="text-gray-300">Sample Rate</span>
              <span className="text-white font-mono">48kHz</span>
            </div>
          </div>
        </div>
      </div>

      {/* Center Column - Live Stats */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        
        {/* Live Training Statistics */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <FontAwesomeIcon icon={faChartLine} className="text-lg text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Live Statistics</h3>
          </div>

          <div className="space-y-6">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Training Progress</span>
                <span className="text-cyan-300 font-mono">{Math.round(trainingProgress)}%</span>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${trainingProgress}%` }}
                />
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Current Epoch</div>
                <div className="text-xl font-bold text-white font-mono">{epoch}</div>
              </div>
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">Training Loss</div>
                <div className="text-xl font-bold text-white font-mono">{loss.toFixed(4)}</div>
              </div>
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">GPU Temp</div>
                <div className="text-xl font-bold text-white font-mono">67°C</div>
              </div>
              <div className="bg-gray-700/30 rounded-lg p-4">
                <div className="text-sm text-gray-400 mb-1">ETA</div>
                <div className="text-xl font-bold text-white font-mono">2h 34m</div>
              </div>
            </div>
          </div>
        </div>

        {/* System Resources */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <FontAwesomeIcon icon={faCog} className="text-lg text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">System Resources</h3>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300">GPU Memory</span>
                <span className="text-gray-300">7.2GB / 11GB</span>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2">
                <div className="h-full bg-gradient-to-r from-green-500 to-yellow-500 rounded-full" style={{ width: '65%' }} />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300">GPU Utilization</span>
                <span className="text-gray-300">89%</span>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2">
                <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" style={{ width: '89%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-300">CPU Usage</span>
                <span className="text-gray-300">34%</span>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2">
                <div className="h-full bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full" style={{ width: '34%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column - Training Visualization */}
      <div className="col-span-12 lg:col-span-4 space-y-6">
        
        {/* Training Curve */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <FontAwesomeIcon icon={faWaveSquare} className="text-lg text-orange-400" />
              </div>
              <h3 className="text-lg font-semibold text-white">Training Curve</h3>
            </div>
          </div>

          {/* Loss Curve Visualization */}
          <div className="h-48 bg-gray-900/30 rounded-xl p-4 border border-gray-600/30 mb-4">
            <div className="w-full h-full relative">
              <div className="absolute inset-0 flex items-end justify-between">
                {trainingData.map((point, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div 
                      className="w-3 bg-gradient-to-t from-cyan-500 to-blue-400 rounded-t-full transition-all duration-500"
                      style={{ height: `${(1 - point.loss) * 160}px` }}
                    />
                    <span className="text-xs text-gray-400 mt-1">{point.epoch}</span>
                  </div>
                ))}
              </div>
              <div className="absolute top-2 left-2 text-xs text-gray-400">Loss</div>
              <div className="absolute bottom-2 right-2 text-xs text-gray-400">Epoch</div>
            </div>
          </div>
        </div>

        {/* Model Checkpoints */}
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <FontAwesomeIcon icon={faDownload} className="text-lg text-cyan-400" />
            </div>
            <h3 className="text-lg font-semibold text-white">Checkpoints</h3>
          </div>

          <div className="space-y-3">
            {[
              { epoch: 250, loss: 0.251, size: '1.2GB', time: '2 min ago' },
              { epoch: 200, loss: 0.324, size: '1.2GB', time: '52 min ago' },
              { epoch: 150, loss: 0.445, size: '1.2GB', time: '1h 42m ago' },
            ].map((checkpoint, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-700/30 rounded-lg hover:bg-gray-700/40 transition-all cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
                  <div>
                    <div className="text-white font-medium text-sm">Epoch {checkpoint.epoch}</div>
                    <div className="text-xs text-gray-400">Loss: {checkpoint.loss}</div>
                  </div>
                </div>
                <div className="text-xs text-gray-400">{checkpoint.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceTraining;
