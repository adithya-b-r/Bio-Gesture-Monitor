"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { Activity, Wind, AlertTriangle, BrainCircuit, PlayCircle, XCircle } from "lucide-react";

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // New State: Controls the visibility of the overlay locally
  const [showFallAlert, setShowFallAlert] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "vitals"), orderBy("timestamp", "desc"), limit(1));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const newData = snapshot.docs[0].data();
        setData(newData);
        
        // Only trigger the alert if the NEW data says fall
        // This allows you to close it, and it won't pop back up until a NEW fall happens
        if (newData.fall_status === 1) {
           setShowFallAlert(true);
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const generateFakeData = async () => {
    const fakeHR = Math.floor(Math.random() * (120 - 50) + 50);
    const fakeSpO2 = Math.floor(Math.random() * (100 - 80) + 80);
    
    await fetch("/api/webhook", {
      method: "POST",
      body: JSON.stringify({
        heart_rate: fakeHR,
        oxygen: fakeSpO2,
        fall_status: Math.random() > 0.7 ? 1 : 0, // Increased chance for testing
        device_name: "Simulated-ESP32"
      })
    });
  };

  if (loading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading Vitals...</div>;

  const isCritical = data?.ai_analysis?.riskScore > 50;
  // We now use the LOCAL state (showFallAlert) instead of just the raw data
  const isFall = showFallAlert; 

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        
        <header className="flex justify-between items-center border-b border-slate-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Bio-Gesture Monitor
            </h1>
            <p className="text-slate-400 text-sm mt-1">Live Patient Telemetry & AI Analysis</p>
          </div>
          <div className="flex gap-2">
             <button 
              onClick={generateFakeData}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-mono transition-all"
            >
              <PlayCircle size={16} /> Simulate Webhook
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Heart Rate Card */}
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
                <Activity className="text-rose-500 animate-pulse" /> Heart Rate
              </h2>
              <span className="text-xs font-mono text-slate-500">BPM</span>
            </div>
            <div className="flex items-end gap-2">
              <span className={`text-6xl font-bold tracking-tighter ${data?.heart_rate > 100 || data?.heart_rate < 60 ? 'text-rose-400' : 'text-white'}`}>
                {data?.heart_rate ?? "--"}
              </span>
              <div className={`w-3 h-3 rounded-full mb-4 ${data?.heart_rate > 0 ? 'bg-rose-500 animate-bounce' : 'bg-slate-700'}`}></div>
            </div>
          </div>

          {/* Oxygen Card */}
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl relative overflow-hidden">
            <div className="flex justify-between items-start mb-4">
              <h2 className="text-lg font-semibold text-slate-300 flex items-center gap-2">
                <Wind className="text-cyan-400" /> Oxygen Level
              </h2>
              <span className="text-xs font-mono text-slate-500">% SpO2</span>
            </div>
            <span className="text-6xl font-bold tracking-tighter text-white">
              {data?.oxygen ?? "--"}
            </span>
          </div>
        </div>

        {/* AI Analysis Panel */}
        <div className={`p-6 rounded-2xl border-2 transition-all duration-500 ${isFall ? 'bg-red-950/30 border-red-500' : isCritical ? 'bg-orange-950/20 border-orange-500' : 'bg-emerald-950/10 border-emerald-500/30'}`}>
          <div className="flex items-center gap-3 mb-4">
            <BrainCircuit className={isCritical ? "text-orange-500" : "text-emerald-500"} size={28} />
            <h3 className="text-xl font-bold text-white">AI Health Assessment</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Prediction</p>
              <p className={`text-lg font-medium ${isCritical ? 'text-orange-400' : 'text-emerald-400'}`}>
                {data?.ai_analysis?.prediction ?? "Analyzing..."}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Model Confidence</p>
              <p className="text-lg font-mono text-white">
                {data?.ai_analysis?.confidence ?? "--"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Risk Score</p>
              <div className="w-full bg-slate-800 h-3 rounded-full mt-2 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-1000 ${isCritical ? 'bg-orange-500' : 'bg-emerald-500'}`} 
                  style={{ width: `${data?.ai_analysis?.riskScore ?? 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* --- FALL DETECTION OVERLAY (Now with Close Button) --- */}
        {isFall && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
             <div className="bg-red-600 text-white p-12 rounded-3xl shadow-2xl text-center border-4 border-red-400 relative max-w-lg w-full">
               
               {/* THE CLOSE BUTTON */}
               <button 
                 onClick={() => setShowFallAlert(false)}
                 className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-red-700 rounded-full p-1 transition-colors"
               >
                 <XCircle size={32} />
               </button>

               <AlertTriangle size={80} className="mx-auto mb-1" />
               <h1 className="text-6xl font-black mb-4">FALL DETECTED!</h1>
               <p className="text-2xl opacity-90 mb-8">Emergency protocols initiated.</p>
               
               <button 
                 onClick={() => setShowFallAlert(false)}
                 className="px-8 py-3 bg-white text-red-600 font-bold rounded-full hover:bg-red-50 transition-colors text-lg"
               >
                 Dismiss Alert
               </button>
             </div>
           </div>
        )}

      </div>
    </main>
  );
}