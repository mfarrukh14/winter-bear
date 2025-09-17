import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faUpload,
  faRobot,
  faGem,
  faPlay,
  faTrash,
  faEdit,
  faCloudDownloadAlt,
} from "@fortawesome/free-solid-svg-icons";

const Models = () => {
  const [models] = useState([
    { id: 1, name: "Winter Voice V1", size: "1.2GB", quality: "High", status: "ready" },
    { id: 2, name: "Arctic Singer", size: "1.5GB", quality: "Ultra", status: "training" },
    { id: 3, name: "Frost Narrator", size: "890MB", quality: "Medium", status: "ready" },
    { id: 4, name: "Snow Whisper", size: "1.1GB", quality: "High", status: "ready" },
  ]);

  return (
    <div className="flex flex-col w-full h-full gap-6 p-2">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-4 mb-2">
          <FontAwesomeIcon icon={faRobot} className="text-4xl text-cyan-300 animate-float" />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Model Management
          </h2>
          <FontAwesomeIcon icon={faGem} className="text-4xl text-cyan-300" />
        </div>
        <p className="text-cyan-300/80">Manage your trained RVC models</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {models.map((model) => (
          <div key={model.id} className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-cyan-500/20 rounded-xl">
                <FontAwesomeIcon icon={faRobot} className="text-2xl text-cyan-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{model.name}</h3>
                <p className="text-sm text-cyan-300">{model.quality} Quality</p>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-cyan-300">Size:</span>
                <span className="text-white">{model.size}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-cyan-300">Status:</span>
                <span className={`${model.status === 'ready' ? 'text-green-300' : 'text-yellow-300'}`}>
                  {model.status.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button className="px-3 py-2 bg-green-500/30 text-green-200 rounded-xl border border-green-500/50 text-sm">
                <FontAwesomeIcon icon={faPlay} />
              </button>
              <button className="px-3 py-2 bg-blue-500/30 text-blue-200 rounded-xl border border-blue-500/50 text-sm">
                <FontAwesomeIcon icon={faDownload} />
              </button>
              <button className="px-3 py-2 bg-red-500/30 text-red-200 rounded-xl border border-red-500/50 text-sm">
                <FontAwesomeIcon icon={faTrash} />
              </button>
            </div>
          </div>
        ))}

        {/* Upload New Model Card */}
        <div className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20 border-dashed">
          <div className="text-center">
            <FontAwesomeIcon icon={faUpload} className="text-4xl text-cyan-400 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">Upload Model</h3>
            <p className="text-sm text-cyan-300 mb-4">Add a new RVC model</p>
            <button className="px-4 py-2 bg-cyan-500/30 text-cyan-200 rounded-xl border border-cyan-500/50">
              Browse Files
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Models;
