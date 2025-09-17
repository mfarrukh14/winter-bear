import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDatabase,
  faUpload,
  faDownload,
  faPlay,
  faPause,
  faTrash,
  faEdit,
  faEye,
  faChartLine,
  faFolder,
  faFile,
  faSearch,
  faFilter,
  faSort,
  faGem,
  faMicrophone,
  faMusic,
  faVolumeUp,
} from "@fortawesome/free-solid-svg-icons";

const Datasets = () => {
  const [selectedDataset, setSelectedDataset] = useState(null);
  const [viewMode, setViewMode] = useState("grid"); // grid or list
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isPlaying, setIsPlaying] = useState(null);

  const datasets = [
    {
      id: 1,
      name: "Winter Voice Collection",
      type: "voice",
      files: 245,
      duration: "4h 32m",
      size: "2.1 GB",
      quality: "High",
      sampleRate: "48kHz",
      created: "2024-01-15",
      status: "ready",
      preview: "/preview1.wav"
    },
    {
      id: 2,
      name: "Arctic Singer Dataset",
      type: "singing",
      files: 189,
      duration: "3h 47m",
      size: "1.8 GB",
      quality: "Ultra",
      sampleRate: "48kHz",
      created: "2024-01-12",
      status: "processing",
      preview: "/preview2.wav"
    },
    {
      id: 3,
      name: "Frost Narrator Pack",
      type: "speech",
      files: 312,
      duration: "5h 21m",
      size: "2.7 GB",
      quality: "Medium",
      sampleRate: "44.1kHz",
      created: "2024-01-10",
      status: "ready",
      preview: "/preview3.wav"
    },
    {
      id: 4,
      name: "Snow Whisper Audio",
      type: "ambient",
      files: 156,
      duration: "2h 18m",
      size: "1.3 GB",
      quality: "High",
      sampleRate: "96kHz",
      created: "2024-01-08",
      status: "ready",
      preview: "/preview4.wav"
    },
    {
      id: 5,
      name: "Blizzard Expressions",
      type: "voice",
      files: 98,
      duration: "1h 45m",
      size: "890 MB",
      quality: "Medium",
      sampleRate: "48kHz",
      created: "2024-01-05",
      status: "training",
      preview: "/preview5.wav"
    },
    {
      id: 6,
      name: "Polar Music Library",
      type: "music",
      files: 67,
      duration: "2h 56m",
      size: "1.4 GB",
      quality: "Ultra",
      sampleRate: "192kHz",
      created: "2024-01-03",
      status: "ready",
      preview: "/preview6.wav"
    }
  ];

  const getTypeIcon = (type) => {
    switch (type) {
      case "voice": return faMicrophone;
      case "singing": return faMusic;
      case "speech": return faVolumeUp;
      case "ambient": return faGem;
      case "music": return faMusic;
      default: return faFile;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "ready": return "green";
      case "processing": return "yellow";
      case "training": return "blue";
      case "error": return "red";
      default: return "gray";
    }
  };

  const filteredDatasets = datasets.filter(dataset => {
    const matchesSearch = dataset.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "all" || dataset.type === filterType;
    return matchesSearch && matchesType;
  });

  const DatasetCard = ({ dataset }) => (
    <div 
      className={`glass-strong rounded-2xl p-6 shadow-xl border transition-all transform hover:scale-105 cursor-pointer ${
        selectedDataset?.id === dataset.id 
          ? 'border-cyan-400 shadow-cyan-500/20' 
          : 'border-cyan-500/20 hover:border-cyan-400/50'
      }`}
      onClick={() => setSelectedDataset(dataset)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-xl bg-${getStatusColor(dataset.status)}-500/20`}>
            <FontAwesomeIcon 
              icon={getTypeIcon(dataset.type)} 
              className={`text-2xl text-${getStatusColor(dataset.status)}-400`} 
            />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">{dataset.name}</h3>
            <p className="text-sm text-cyan-300 capitalize">{dataset.type} Dataset</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-medium bg-${getStatusColor(dataset.status)}-500/20 text-${getStatusColor(dataset.status)}-200 border border-${getStatusColor(dataset.status)}-500/50`}>
          {dataset.status.toUpperCase()}
        </div>
      </div>

      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between">
            <span className="text-cyan-300">Files:</span>
            <span className="text-white font-mono">{dataset.files}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cyan-300">Duration:</span>
            <span className="text-white font-mono">{dataset.duration}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cyan-300">Size:</span>
            <span className="text-white font-mono">{dataset.size}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-cyan-300">Quality:</span>
            <span className="text-white font-mono">{dataset.quality}</span>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsPlaying(isPlaying === dataset.id ? null : dataset.id);
            }}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-500/30 hover:bg-green-500/40 text-green-200 rounded-xl border border-green-500/50 transition-all text-sm"
          >
            <FontAwesomeIcon icon={isPlaying === dataset.id ? faPause : faPlay} />
            Preview
          </button>
          <button
            onClick={(e) => e.stopPropagation()}
            className="px-3 py-2 bg-blue-500/30 hover:bg-blue-500/40 text-blue-200 rounded-xl border border-blue-500/50 transition-all"
          >
            <FontAwesomeIcon icon={faEye} />
          </button>
          <button
            onClick={(e) => e.stopPropagation()}
            className="px-3 py-2 bg-cyan-500/30 hover:bg-cyan-500/40 text-cyan-200 rounded-xl border border-cyan-500/50 transition-all"
          >
            <FontAwesomeIcon icon={faEdit} />
          </button>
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
            icon={faDatabase} 
            className="text-4xl text-cyan-300 animate-float" 
          />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Dataset Management
          </h2>
          <FontAwesomeIcon 
            icon={faGem} 
            className="text-4xl text-cyan-300" 
          />
        </div>
        <p className="text-cyan-300/80">Organize and manage your training datasets</p>
      </div>

      {/* Controls Bar */}
      <div className="glass-strong rounded-2xl p-4 shadow-xl border border-cyan-500/20">
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <FontAwesomeIcon 
                icon={faSearch} 
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-400" 
              />
              <input
                type="text"
                placeholder="Search datasets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white placeholder-cyan-300/50 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
              />
            </div>

            {/* Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 bg-white/10 border border-cyan-500/30 rounded-xl text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="all">All Types</option>
              <option value="voice">Voice</option>
              <option value="singing">Singing</option>
              <option value="speech">Speech</option>
              <option value="ambient">Ambient</option>
              <option value="music">Music</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-green-500/30 hover:bg-green-500/40 text-green-200 rounded-xl border border-green-500/50 transition-all">
              <FontAwesomeIcon icon={faUpload} />
              Upload Dataset
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-500/30 hover:bg-blue-500/40 text-blue-200 rounded-xl border border-blue-500/50 transition-all">
              <FontAwesomeIcon icon={faFolder} />
              New Dataset
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col lg:flex-row gap-6 flex-1">
        
        {/* Dataset Grid */}
        <div className="lg:w-2/3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">
              Datasets ({filteredDatasets.length})
            </h3>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-2 rounded-lg transition-all ${
                  viewMode === "grid" 
                    ? 'bg-cyan-500/30 text-cyan-200' 
                    : 'bg-white/10 text-cyan-300 hover:bg-white/20'
                }`}
              >
                Grid
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`px-3 py-2 rounded-lg transition-all ${
                  viewMode === "list" 
                    ? 'bg-cyan-500/30 text-cyan-200' 
                    : 'bg-white/10 text-cyan-300 hover:bg-white/20'
                }`}
              >
                List
              </button>
            </div>
          </div>

          <div className={`${
            viewMode === "grid" 
              ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" 
              : "space-y-4"
          } max-h-[600px] overflow-y-auto custom-scrollbar`}>
            {filteredDatasets.map((dataset) => (
              <DatasetCard key={dataset.id} dataset={dataset} />
            ))}
          </div>
        </div>

        {/* Dataset Details */}
        <div className="lg:w-1/3">
          {selectedDataset ? (
            <div className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20 sticky top-0">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Dataset Details</h3>
                <button className="p-2 hover:bg-white/10 rounded-lg transition-all text-cyan-400">
                  <FontAwesomeIcon icon={faEdit} />
                </button>
              </div>

              <div className="space-y-6">
                {/* Basic Info */}
                <div>
                  <h4 className="text-lg font-semibold text-cyan-200 mb-3">
                    {selectedDataset.name}
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-cyan-300">Type:</span>
                      <span className="text-white capitalize">{selectedDataset.type}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-300">Created:</span>
                      <span className="text-white">{selectedDataset.created}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-300">Sample Rate:</span>
                      <span className="text-white">{selectedDataset.sampleRate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-300">Status:</span>
                      <span className={`text-${getStatusColor(selectedDataset.status)}-200 capitalize`}>
                        {selectedDataset.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Statistics */}
                <div className="bg-white/5 rounded-xl p-4 border border-cyan-500/20">
                  <h5 className="text-sm font-medium text-cyan-200 mb-3 flex items-center gap-2">
                    <FontAwesomeIcon icon={faChartLine} />
                    Statistics
                  </h5>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="text-center p-3 bg-blue-500/20 rounded-lg">
                      <div className="text-2xl font-bold text-blue-200">{selectedDataset.files}</div>
                      <div className="text-blue-300">Files</div>
                    </div>
                    <div className="text-center p-3 bg-green-500/20 rounded-lg">
                      <div className="text-2xl font-bold text-green-200">{selectedDataset.duration}</div>
                      <div className="text-green-300">Duration</div>
                    </div>
                    <div className="text-center p-3 bg-purple-500/20 rounded-lg">
                      <div className="text-2xl font-bold text-purple-200">{selectedDataset.size}</div>
                      <div className="text-purple-300">Size</div>
                    </div>
                    <div className="text-center p-3 bg-cyan-500/20 rounded-lg">
                      <div className="text-2xl font-bold text-cyan-200">{selectedDataset.quality}</div>
                      <div className="text-cyan-300">Quality</div>
                    </div>
                  </div>
                </div>

                {/* Quality Analysis */}
                <div className="bg-white/5 rounded-xl p-4 border border-cyan-500/20">
                  <h5 className="text-sm font-medium text-cyan-200 mb-3">Quality Analysis</h5>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-cyan-300">Audio Quality</span>
                        <span className="text-green-300">92%</span>
                      </div>
                      <div className="w-full bg-gray-700/50 rounded-full h-2">
                        <div className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full" style={{ width: '92%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-cyan-300">Consistency</span>
                        <span className="text-blue-300">87%</span>
                      </div>
                      <div className="w-full bg-gray-700/50 rounded-full h-2">
                        <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full" style={{ width: '87%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-cyan-300">Diversity</span>
                        <span className="text-purple-300">78%</span>
                      </div>
                      <div className="w-full bg-gray-700/50 rounded-full h-2">
                        <div className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full" style={{ width: '78%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3">
                  <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-500/30 hover:bg-blue-500/40 text-blue-200 rounded-xl border border-blue-500/50 transition-all">
                    <FontAwesomeIcon icon={faPlay} />
                    Start Training
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex items-center justify-center gap-2 px-3 py-2 bg-green-500/30 hover:bg-green-500/40 text-green-200 rounded-xl border border-green-500/50 transition-all text-sm">
                      <FontAwesomeIcon icon={faDownload} />
                      Export
                    </button>
                    <button className="flex items-center justify-center gap-2 px-3 py-2 bg-red-500/30 hover:bg-red-500/40 text-red-200 rounded-xl border border-red-500/50 transition-all text-sm">
                      <FontAwesomeIcon icon={faTrash} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20 h-fit">
              <div className="text-center py-12">
                <FontAwesomeIcon icon={faDatabase} className="text-6xl text-cyan-400/50 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Dataset Selected</h3>
                <p className="text-cyan-300/70">Select a dataset to view details</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Datasets;
