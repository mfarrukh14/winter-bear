import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import VoiceTraining from "./DasboardScreens/VoiceTraining";
import Inference from "./DasboardScreens/Inference";
import AudioCleaning from "./DasboardScreens/AudioCleaning";
import Datasets from "./DasboardScreens/Datasets";
import Preprocessing from "./DasboardScreens/Preprocessing";
import Models from "./DasboardScreens/Models";
import Realtime from "./DasboardScreens/Realtime";
import Analytics from "./DasboardScreens/Analytics";
import AudioTools from "./DasboardScreens/AudioTools";
import Settings from "./DasboardScreens/Settings";

const Dashboard = () => {
  const [activeScreen, setActiveScreen] = useState("Voice Training");

  const renderScreen = () => {
    switch (activeScreen) {
      case "Voice Training":
        return <VoiceTraining />;
      case "Inference":
        return <Inference />;
      case "Audio Cleaning":
        return <AudioCleaning />;
      case "Datasets":
        return <Datasets />;
      case "Preprocessing":
        return <Preprocessing />;
      case "Models":
        return <Models />;
      case "Real-time":
        return <Realtime />;
      case "Analytics":
        return <Analytics />;
      case "Audio Tools":
        return <AudioTools />;
      case "Settings":
        return <Settings />;
      default:
        return <VoiceTraining />;
    }
  };

  return (
    <main className="relative min-h-screen overflow-hidden">

      <div className="relative z-10 flex min-h-screen">
        {/* Sidebar */}
        <div className="flex-shrink-0">
          <Sidebar activeItem={activeScreen} onMenuItemClick={setActiveScreen} />
        </div>
        
        {/* Main content area */}
        <div className="flex-1 flex flex-col">
          <Topbar />
          <div className="flex-1 p-6">
            {renderScreen()}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
