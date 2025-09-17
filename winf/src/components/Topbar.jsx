import React, { useState, useEffect } from "react"; 
import BatteryGauge from "react-battery-gauge";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faGem,
    faClock,
    faWifi,
    faMicrophone,
    faVolumeUp,
    faThermometerHalf,
  } from "@fortawesome/free-solid-svg-icons";

function Topbar() {

      const [batteryLevel, setBatteryLevel] = useState(100);
      const [isCharging, setIsCharging] = useState(false);
      const [time, setTime] = useState("");
      const [networkType, setNetworkType] = useState("wifi");
      const [cpuTemp, setCpuTemp] = useState(42);
      const [isRecording, setIsRecording] = useState(false);

        useEffect(() => {
          if ("getBattery" in navigator) {
            navigator.getBattery().then((battery) => {
              setBatteryLevel(Math.round(battery.level * 100));
              setIsCharging(battery.charging);
      
              battery.addEventListener("levelchange", () =>
                setBatteryLevel(Math.round(battery.level * 100))
              );
              battery.addEventListener("chargingchange", () =>
                setIsCharging(battery.charging)
              );
            });
          }
        }, []);
      
        useEffect(() => {
          const updateClock = () => {
            const now = new Date();
            const hours = now.getHours() % 12 || 12;
            const minutes = now.getMinutes().toString().padStart(2, "0");
            const ampm = now.getHours() >= 12 ? "PM" : "AM";
            setTime(`${hours}:${minutes} ${ampm}`);
          };
      
          updateClock();
          const interval = setInterval(updateClock, 60000);
          return () => clearInterval(interval);
        }, []);

        // Simulate CPU temperature changes
        useEffect(() => {
          const interval = setInterval(() => {
            setCpuTemp(prev => Math.max(35, Math.min(65, prev + (Math.random() - 0.5) * 4)));
          }, 3000);
          return () => clearInterval(interval);
        }, []);

    return (
        <div className="h-16 px-6 bg-gray-800/30 backdrop-blur-xl text-white flex items-center justify-between border-b border-gray-700/50">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <FontAwesomeIcon 
                  icon={faGem} 
                  className="text-cyan-400 text-xl" 
                />
                <div>
                  <h1 className="text-lg font-bold text-white">
                    Winter Bear
                  </h1>
                  <p className="text-xs text-gray-400">RVC Voice Training & Inference</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
                {/* Recording indicator */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all ${
                  isRecording ? 'bg-red-500/20 border border-red-500/50' : 'bg-gray-700/30 border border-gray-600/50'
                }`}>
                  <FontAwesomeIcon 
                    icon={faMicrophone} 
                    className={`text-sm ${isRecording ? 'text-red-400 animate-pulse' : 'text-gray-400'}`} 
                  />
                  <span className="text-xs font-medium">{isRecording ? 'REC' : 'IDLE'}</span>
                </div>

                {/* Audio output indicator */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-700/30 border border-gray-600/50">
                  <FontAwesomeIcon icon={faVolumeUp} className="text-sm text-green-400" />
                  <div className="flex gap-1">
                    {[...Array(4)].map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-0.5 h-3 rounded-full bg-green-400 animate-pulse`}
                        style={{ 
                          animationDelay: `${i * 0.1}s`,
                          opacity: Math.random() > 0.3 ? 1 : 0.3 
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* CPU Temperature */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-700/30 border border-gray-600/50">
                  <FontAwesomeIcon icon={faThermometerHalf} className="text-sm text-blue-400" />
                  <span className="text-xs font-medium">{Math.round(cpuTemp)}°C</span>
                </div>

                {/* Time */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-700/30 border border-gray-600/50">
                    <FontAwesomeIcon icon={faClock} className="text-white text-sm" />
                    <span className="text-sm font-mono">{time}</span>
                </div>

                {/* Network */}
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-700/30 border border-gray-600/50">
                    <FontAwesomeIcon icon={faWifi} className="text-sm text-cyan-400" />
                </div>

                {/* Battery */}
                <div className="flex items-center px-2 py-1.5 rounded-lg bg-gray-700/30 border border-gray-600/50">
                    <BatteryGauge
                        value={batteryLevel}
                        charging={isCharging}
                        size={30}
                        customization={{
                            batteryBody: {
                                strokeWidth: 3,
                                cornerRadius: 8,
                                fill: "none",
                                strokeColor: "#22d3ee",
                            },
                            batteryCap: {
                                fill: "none",
                                strokeWidth: 3,
                                strokeColor: "#22d3ee",
                                cornerRadius: 6,
                            },
                            batteryMeter: {
                                fill: batteryLevel > 20 ? "#10b981" : "#ef4444",
                                lowBatteryValue: 20,
                                lowBatteryFill: "#ef4444",
                                outerGap: 1,
                                noOfCells: 4,
                                interCellsGap: 1,
                            },
                        }}
                    />
                </div>
            </div>
        </div>
    )
}

export default Topbar