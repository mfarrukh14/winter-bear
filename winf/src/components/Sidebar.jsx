import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMicrophone,
  faWaveSquare,
  faBroom,
  faRobot,
  faChartLine,
  faDatabase,
  faCog,
  faDownload,
  faUpload,
  faPlay,
  faMusic,
  faGem,
} from "@fortawesome/free-solid-svg-icons";

const Sidebar = ({ activeItem, onMenuItemClick }) => {
  const menuItems = [
    { name: "Voice Training", icon: faMicrophone, tooltip: "Train RVC Models" },
    { name: "Inference", icon: faRobot, tooltip: "Voice Conversion" },
    { name: "Audio Cleaning", icon: faBroom, tooltip: "Denoise & Enhance" },
    { name: "Datasets", icon: faDatabase, tooltip: "Manage Training Data" },
    { name: "Preprocessing", icon: faWaveSquare, tooltip: "Audio Processing" },
    { name: "Models", icon: faDownload, tooltip: "Model Management" },
    { name: "Real-time", icon: faPlay, tooltip: "Live Conversion" },
    { name: "Analytics", icon: faChartLine, tooltip: "Training Metrics" },
    { name: "Audio Tools", icon: faMusic, tooltip: "Audio Utilities" },
    { name: "Settings", icon: faCog, tooltip: "Configuration" },
  ];

  return (
    <aside className="w-20 h-screen bg-gray-800/50 backdrop-blur-xl border-r border-gray-700/50 flex flex-col items-center py-6">
      {/* Logo/Brand */}
      <div className="mb-8 p-3 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-xl border border-cyan-500/30">
        <FontAwesomeIcon 
          icon={faGem} 
          className="text-2xl text-cyan-400" 
        />
      </div>
      
      <nav className="flex flex-col gap-2 flex-1">
        {menuItems.map((item, index) => (
          <div key={item.name} className="relative group">
            <button
              onClick={() => onMenuItemClick(item.name)}
              className={`relative w-12 h-12 rounded-xl transition-all duration-300 flex items-center justify-center ${
                activeItem === item.name 
                  ? "bg-gradient-to-br from-cyan-500/30 to-blue-500/30 border border-cyan-400/50 shadow-lg shadow-cyan-500/25" 
                  : "bg-gray-700/30 hover:bg-gray-600/40 border border-gray-600/50 hover:border-gray-500/50"
              }`}
            >
              <FontAwesomeIcon 
                icon={item.icon} 
                className={`text-lg ${
                  activeItem === item.name ? "text-cyan-300" : "text-gray-300 hover:text-white"
                }`}
              />
              
              {/* Active indicator */}
              {activeItem === item.name && (
                <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-1 h-6 bg-cyan-400 rounded-r-full"></div>
              )}
            </button>
            
            {/* Tooltip */}
            <div className="absolute left-full ml-4 top-1/2 transform -translate-y-1/2 bg-gray-800/90 text-white text-sm px-3 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-50 backdrop-blur-sm border border-gray-600/50">
              {item.tooltip}
              <div className="absolute right-full top-1/2 transform -translate-y-1/2 border-4 border-transparent border-r-gray-800/90"></div>
            </div>
          </div>
        ))}
      </nav>
      
      {/* Bottom decorative element */}
      <div className="mt-4 w-8 h-1 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full opacity-50"></div>
    </aside>
  );
};

export default Sidebar;
