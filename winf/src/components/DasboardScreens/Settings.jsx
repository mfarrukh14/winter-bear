import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCog,
  faGem,
  faServer,
  faShieldAlt,
  faPalette,
  faVolumeUp,
  faMicrophone,
  faDatabase,
} from "@fortawesome/free-solid-svg-icons";

const Settings = () => {
  const [settings, setSettings] = useState({
    audio: {
      inputDevice: "Default Microphone",
      outputDevice: "Default Speakers",
      sampleRate: "48000",
      bufferSize: "512",
    },
    processing: {
      maxConcurrent: 4,
      gpuAcceleration: true,
      autoSave: true,
      qualityPreset: "high",
    },
    interface: {
      theme: "winter",
      animations: true,
      notifications: true,
      autoUpdate: true,
    }
  });

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  return (
    <div className="flex flex-col w-full h-full gap-6 p-2">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-4 mb-2">
          <FontAwesomeIcon icon={faCog} className="text-4xl text-cyan-300 animate-float" />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Settings
          </h2>
          <FontAwesomeIcon icon={faGem} className="text-4xl text-cyan-300" />
        </div>
        <p className="text-cyan-300/80">Configure Winter Bear settings</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {/* Audio Settings */}
        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faVolumeUp} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Audio Settings</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cyan-200">Input Device</label>
              <select 
                value={settings.audio.inputDevice}
                onChange={(e) => updateSetting('audio', 'inputDevice', e.target.value)}
                className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                <option>Default Microphone</option>
                <option>USB Microphone</option>
                <option>Audio Interface</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-cyan-200">Output Device</label>
              <select 
                value={settings.audio.outputDevice}
                onChange={(e) => updateSetting('audio', 'outputDevice', e.target.value)}
                className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                <option>Default Speakers</option>
                <option>Headphones</option>
                <option>Studio Monitors</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-cyan-200">Sample Rate</label>
              <select 
                value={settings.audio.sampleRate}
                onChange={(e) => updateSetting('audio', 'sampleRate', e.target.value)}
                className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="44100">44.1 kHz</option>
                <option value="48000">48 kHz</option>
                <option value="96000">96 kHz</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-cyan-200">Buffer Size</label>
              <select 
                value={settings.audio.bufferSize}
                onChange={(e) => updateSetting('audio', 'bufferSize', e.target.value)}
                className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="128">128 samples</option>
                <option value="256">256 samples</option>
                <option value="512">512 samples</option>
                <option value="1024">1024 samples</option>
              </select>
            </div>
          </div>
        </div>

        {/* Processing Settings */}
        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faServer} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Processing</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cyan-200">Max Concurrent Jobs</label>
              <input
                type="number"
                min="1"
                max="8"
                value={settings.processing.maxConcurrent}
                onChange={(e) => updateSetting('processing', 'maxConcurrent', Number(e.target.value))}
                className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-cyan-200">Quality Preset</label>
              <select 
                value={settings.processing.qualityPreset}
                onChange={(e) => updateSetting('processing', 'qualityPreset', e.target.value)}
                className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="fast">Fast</option>
                <option value="balanced">Balanced</option>
                <option value="high">High Quality</option>
                <option value="ultra">Ultra Quality</option>
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-cyan-200">GPU Acceleration</label>
                <button
                  onClick={() => updateSetting('processing', 'gpuAcceleration', !settings.processing.gpuAcceleration)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.processing.gpuAcceleration ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                    settings.processing.gpuAcceleration ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-cyan-200">Auto-save Projects</label>
                <button
                  onClick={() => updateSetting('processing', 'autoSave', !settings.processing.autoSave)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.processing.autoSave ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                    settings.processing.autoSave ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interface Settings */}
        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faPalette} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">Interface</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-cyan-200">Theme</label>
              <select 
                value={settings.interface.theme}
                onChange={(e) => updateSetting('interface', 'theme', e.target.value)}
                className="w-full px-3 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="winter">Winter Bear</option>
                <option value="arctic">Arctic Blue</option>
                <option value="frost">Frost White</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-cyan-200">Animations</label>
                <button
                  onClick={() => updateSetting('interface', 'animations', !settings.interface.animations)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.interface.animations ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                    settings.interface.animations ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-cyan-200">Notifications</label>
                <button
                  onClick={() => updateSetting('interface', 'notifications', !settings.interface.notifications)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.interface.notifications ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                    settings.interface.notifications ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-cyan-200">Auto Updates</label>
                <button
                  onClick={() => updateSetting('interface', 'autoUpdate', !settings.interface.autoUpdate)}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    settings.interface.autoUpdate ? 'bg-cyan-500' : 'bg-gray-600'
                  }`}
                >
                  <div className={`absolute w-5 h-5 bg-white rounded-full top-0.5 transition-transform ${
                    settings.interface.autoUpdate ? 'translate-x-6' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20 lg:col-span-2 xl:col-span-3">
          <div className="flex items-center gap-3 mb-6">
            <FontAwesomeIcon icon={faShieldAlt} className="text-2xl text-cyan-400" />
            <h3 className="text-xl font-bold text-white">System Information</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white/5 rounded-xl p-4 border border-cyan-500/20">
              <div className="text-sm text-cyan-300 mb-1">Version</div>
              <div className="text-lg font-bold text-white">Winter Bear v1.0.0</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-cyan-500/20">
              <div className="text-sm text-cyan-300 mb-1">GPU</div>
              <div className="text-lg font-bold text-white">NVIDIA RTX 4090</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-cyan-500/20">
              <div className="text-sm text-cyan-300 mb-1">Memory</div>
              <div className="text-lg font-bold text-white">32 GB RAM</div>
            </div>
            <div className="bg-white/5 rounded-xl p-4 border border-cyan-500/20">
              <div className="text-sm text-cyan-300 mb-1">Storage</div>
              <div className="text-lg font-bold text-white">2 TB SSD</div>
            </div>
          </div>

          <div className="mt-6 flex gap-4">
            <button className="px-6 py-3 bg-blue-500/30 hover:bg-blue-500/40 text-blue-200 rounded-xl border border-blue-500/50 transition-all">
              Check for Updates
            </button>
            <button className="px-6 py-3 bg-green-500/30 hover:bg-green-500/40 text-green-200 rounded-xl border border-green-500/50 transition-all">
              Export Settings
            </button>
            <button className="px-6 py-3 bg-yellow-500/30 hover:bg-yellow-500/40 text-yellow-200 rounded-xl border border-yellow-500/50 transition-all">
              Reset to Defaults
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
