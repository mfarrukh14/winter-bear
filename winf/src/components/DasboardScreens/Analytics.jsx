import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartLine,
  faDownload,
  faGem,
  faRobot,
  faChartBar,
  faDatabase,
} from "@fortawesome/free-solid-svg-icons";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";

const Analytics = () => {
  const trainingData = [
    { epoch: 0, loss: 1.2, accuracy: 0.65 },
    { epoch: 50, loss: 0.8, accuracy: 0.78 },
    { epoch: 100, loss: 0.6, accuracy: 0.85 },
    { epoch: 150, loss: 0.45, accuracy: 0.89 },
    { epoch: 200, loss: 0.32, accuracy: 0.92 },
    { epoch: 250, loss: 0.25, accuracy: 0.94 },
  ];

  const modelPerformance = [
    { name: 'Winter Voice V1', quality: 94, size: 1.2 },
    { name: 'Arctic Singer', quality: 97, size: 1.5 },
    { name: 'Frost Narrator', quality: 89, size: 0.9 },
    { name: 'Snow Whisper', quality: 92, size: 1.1 },
  ];

  return (
    <div className="flex flex-col w-full h-full gap-6 p-2">
      <div className="text-center mb-4">
        <div className="flex items-center justify-center gap-4 mb-2">
          <FontAwesomeIcon icon={faChartLine} className="text-4xl text-cyan-300 animate-float" />
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-200 to-blue-200 bg-clip-text text-transparent">
            Training Analytics
          </h2>
          <FontAwesomeIcon icon={faGem} className="text-4xl text-cyan-300" />
        </div>
        <p className="text-cyan-300/80">Monitor training progress and model performance</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        <div className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20">
          <div className="text-center">
            <FontAwesomeIcon icon={faRobot} className="text-3xl text-cyan-400 mb-3" />
            <div className="text-2xl font-bold text-white">12</div>
            <div className="text-sm text-cyan-300">Active Models</div>
          </div>
        </div>
        <div className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20">
          <div className="text-center">
            <FontAwesomeIcon icon={faDatabase} className="text-3xl text-green-400 mb-3" />
            <div className="text-2xl font-bold text-white">847</div>
            <div className="text-sm text-cyan-300">Total Hours</div>
          </div>
        </div>
        <div className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20">
          <div className="text-center">
            <FontAwesomeIcon icon={faChartBar} className="text-3xl text-purple-400 mb-3" />
            <div className="text-2xl font-bold text-white">94.2%</div>
            <div className="text-sm text-cyan-300">Avg Quality</div>
          </div>
        </div>
        <div className="glass-strong rounded-2xl p-6 shadow-xl border border-cyan-500/20">
          <div className="text-center">
            <FontAwesomeIcon icon={faChartLine} className="text-3xl text-yellow-400 mb-3" />
            <div className="text-2xl font-bold text-white">24</div>
            <div className="text-sm text-cyan-300">Completed</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <FontAwesomeIcon icon={faChartLine} className="text-cyan-400" />
            Training Progress
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trainingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="epoch" stroke="#67e8f9" />
                <YAxis stroke="#67e8f9" />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: "#1f2937", 
                    border: "1px solid #67e8f9",
                    borderRadius: "8px"
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="loss" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  dot={{ fill: "#ef4444", strokeWidth: 2 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="accuracy" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={{ fill: "#10b981", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-strong rounded-3xl p-6 shadow-2xl border border-cyan-500/20">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <FontAwesomeIcon icon={faChartBar} className="text-cyan-400" />
            Model Performance
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelPerformance}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#67e8f9" />
                <YAxis stroke="#67e8f9" />
                <Tooltip
                  contentStyle={{ 
                    backgroundColor: "#1f2937", 
                    border: "1px solid #67e8f9",
                    borderRadius: "8px"
                  }}
                />
                <Bar dataKey="quality" fill="#67e8f9" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
