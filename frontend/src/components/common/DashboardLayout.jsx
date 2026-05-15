import { useState } from "react";
import { Outlet } from "react-router-dom"; // Outlet ka sahi use karenge ab
import Sidebar from "./Sidebar";
import Header from "./Header";
import GlobalDialer from "../calls/GlobalDialer";
import ActiveCallBar from "../calls/ActiveCallBar";

export default function DashboardLayout() { // Removed {children} prop because we use Outlet
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDialerOpen, setIsDialerOpen] = useState(false);
  const [activeCall, setActiveCall] = useState(null);

  const toggleDialer = () => setIsDialerOpen((prev) => !prev);
  
  const startCall = (data) => {
    setActiveCall(data);
    setIsDialerOpen(false);
  };

  return (
    <div className="flex w-full h-[100dvh] bg-[#F7F8FA] overflow-hidden relative">
      {/* Sidebar Component */}
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header 
          onDialerClick={toggleDialer} 
          setIsOpen={setIsSidebarOpen} 
        />

        {/* 
          Main Container:
          Note: Chat page ke liye inner container h-full handle karega takii header scroll na ho.
        */}
        <main className="flex-1 w-full overflow-hidden relative flex flex-col">
          <div className="max-w-[1600px] mx-auto w-full h-full flex flex-col min-h-0">
            {/* FIX: Replaced {children} with <Outlet /> to match React Router nesting */}
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global Overlays */}
      <GlobalDialer
        isOpen={isDialerOpen}
        onClose={() => setIsDialerOpen(false)}
        onStartCall={startCall}
      />
      {activeCall && (
        <ActiveCallBar
          callData={activeCall}
          onEndCall={() => setActiveCall(null)}
        />
      )}
    </div>
  );
}