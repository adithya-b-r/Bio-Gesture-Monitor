"use client";
import { useState, useEffect, useMemo } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, limit, onSnapshot } from "firebase/firestore";
import { Activity, Wind, AlertTriangle, BrainCircuit, PlayCircle, XCircle, Clock, Calendar, History, ChevronRight, Info, Cpu, Network } from "lucide-react";

export default function Home() {
  const [history, setHistory] = useState([]);
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFallAlert, setShowFallAlert] = useState(false);
  const [showAbout, setShowAbout] = useState(false); // State for About Modal
  const [fallTimestamp, setFallTimestamp] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "vitals"), orderBy("timestamp", "desc"), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const docs = snapshot.docs.map(doc => {
          const data = doc.data();
          const dateObj = data.timestamp ? new Date(data.timestamp.seconds * 1000) : new Date();
          return {
            id: doc.id,
            ...data,
            rawDate: dateObj,
            formattedDate: dateObj.toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric' }),
            formattedTime: dateObj.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' })
          };
        });

        setHistory(docs);
        const newLatest = docs[0];
        setLatest(newLatest);

        if (newLatest.fall_status === 1) {
           setShowFallAlert(true);
           setFallTimestamp(new Date().toLocaleTimeString());
        }
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const groupedHistory = useMemo(() => {
    const groups = {};
    history.forEach(record => {
      if (!groups[record.formattedDate]) {
        groups[record.formattedDate] = [];
      }
      groups[record.formattedDate].push(record);
    });
    return groups;
  }, [history]);

  const generateFakeData = async () => {
    const fakeHR = Math.floor(Math.random() * (120 - 50) + 50);
    const fakeSpO2 = Math.floor(Math.random() * (100 - 80) + 80);
    
    await fetch("/api/webhook", {
      method: "POST",
      body: JSON.stringify({
        heart_rate: fakeHR,
        oxygen: fakeSpO2,
        fall_status: Math.random() > 0.8 ? 1 : 0, 
        device_name: "Simulated-ESP32"
      })
    });
  };

  if (loading) return <div className="min-h-screen bg-slate-950 text-cyan-500 flex items-center justify-center font-mono">Loading Biosignals...</div>;

  const isCritical = latest?.ai_analysis?.riskScore > 50;
  const isFall = showFallAlert; 

  return (
    <main className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans selection:bg-cyan-500/30">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* HEADER */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 gap-4">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
              Bio-Gesture G2
            </h1>
            <p className="text-slate-400 text-sm mt-1 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              System Online • Monitoring Active
            </p>
          </div>
          <div className="flex gap-3">
            <button 
                onClick={() => setShowAbout(true)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-mono transition-all"
            >
                <Info size={16} /> SYSTEM INFO
            </button>
            <button 
                onClick={generateFakeData}
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 border border-slate-700 hover:border-cyan-500 hover:text-cyan-400 rounded-xl text-xs font-mono transition-all duration-300 shadow-lg group"
            >
                <PlayCircle size={16} className="group-hover:text-cyan-400 transition-colors" /> TEST SIGNAL
            </button>
          </div>
        </header>

        {/* METRICS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Heart Rate */}
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 p-6 rounded-3xl relative overflow-hidden group hover:border-slate-700 transition-colors">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                <Activity size={100} />
            </div>
            <div className="flex justify-between items-start mb-8">
              <h2 className="text-lg font-medium text-slate-400 flex items-center gap-2">
                <Activity className="text-rose-500" size={20} /> Heart Rate
              </h2>
            </div>
            <div className="flex items-baseline gap-3">
              <span className={`text-7xl font-bold tracking-tighter ${latest?.heart_rate > 100 || latest?.heart_rate < 60 ? 'text-rose-400' : 'text-white'}`}>
                {latest?.heart_rate ?? "--"}
              </span>
              <span className="text-slate-500 font-mono mb-2">bpm</span>
            </div>
            <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 w-1/2 animate-pulse"></div>
            </div>
          </div>

          {/* Oxygen */}
          <div className="bg-slate-900/60 backdrop-blur-sm border border-slate-800 p-6 rounded-3xl relative overflow-hidden group hover:border-slate-700 transition-colors">
            <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
                <Wind size={100} />
            </div>
            <div className="flex justify-between items-start mb-8">
              <h2 className="text-lg font-medium text-slate-400 flex items-center gap-2">
                <Wind className="text-cyan-400" size={20} /> SpO2 Level
              </h2>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-7xl font-bold tracking-tighter text-white">
                {latest?.oxygen ?? "--"}
              </span>
              <span className="text-slate-500 font-mono mb-2">%</span>
            </div>
             <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 w-[98%]"></div>
            </div>
          </div>

          {/* AI Assessment */}
          <div className={`p-6 rounded-3xl border transition-all duration-500 md:col-span-2 lg:col-span-1 flex flex-col justify-between ${isCritical ? 'bg-orange-950/10 border-orange-500/50' : 'bg-emerald-950/10 border-emerald-500/30'}`}>
             <div>
                <div className="flex items-center gap-2 mb-6">
                    <BrainCircuit className={isCritical ? "text-orange-500" : "text-emerald-500"} size={24} />
                    <h3 className="text-lg font-medium text-slate-200">AI Analysis</h3>
                </div>
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">Status</span>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${isCritical ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                            {latest?.ai_analysis?.prediction ?? "Analyzing..."}
                        </span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-sm text-slate-500">Confidence</span>
                        <span className="font-mono text-white">{latest?.ai_analysis?.confidence ?? "--"}</span>
                    </div>
                </div>
             </div>
             <div className="mt-6">
                 <div className="flex justify-between text-xs text-slate-500 mb-2">
                    <span>Risk Score</span>
                    <span>{latest?.ai_analysis?.riskScore ?? 0}/100</span>
                 </div>
                 <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-1000 ${isCritical ? 'bg-orange-500' : 'bg-emerald-500'}`} 
                      style={{ width: `${latest?.ai_analysis?.riskScore ?? 0}%` }}
                    ></div>
                 </div>
             </div>
          </div>
        </div>

        {/* HISTORY SECTION */}
        <section className="pt-4">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-slate-900 rounded-lg border border-slate-800">
                    <History className="text-cyan-400" size={20} />
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">Historical Data</h3>
                    <p className="text-slate-500 text-sm">Grouped by date • Last 50 entries</p>
                </div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
                <div className="max-h-[500px] overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-700 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-cyan-500 transition-colors">
                    <table className="w-full text-left text-sm text-slate-400">
                        <thead className="bg-slate-950/90 text-slate-400 uppercase font-mono text-xs sticky top-0 z-10 backdrop-blur-md">
                            <tr>
                                <th className="px-6 py-4 font-medium tracking-wider">Time</th>
                                <th className="px-6 py-4 font-medium tracking-wider">Status</th>
                                <th className="px-6 py-4 font-medium tracking-wider text-right">Heart Rate</th>
                                <th className="px-6 py-4 font-medium tracking-wider text-right">Oxygen</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/50">
                            {Object.entries(groupedHistory).map(([date, records]) => (
                                <div key={date} style={{ display: 'contents' }}>
                                    <tr className="bg-slate-900/80">
                                        <td colSpan="4" className="px-6 py-3">
                                            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-widest font-mono">
                                                <Calendar size={12} /> {date}
                                            </div>
                                        </td>
                                    </tr>
                                    {records.map((record) => (
                                        <tr key={record.id} className="hover:bg-slate-800/30 transition-colors group">
                                            <td className="px-6 py-4 font-mono text-slate-300 group-hover:text-white transition-colors border-l-2 border-transparent hover:border-cyan-500/50">
                                                {record.formattedTime}
                                            </td>
                                            <td className="px-6 py-4">
                                                {record.fall_status === 1 ? (
                                                    <span className="inline-flex items-center gap-1.5 bg-red-500/10 text-red-400 px-2.5 py-1 rounded-md text-xs font-bold border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]">
                                                        <AlertTriangle size={12} /> FALL DETECTED
                                                    </span>
                                                ) : record.ai_analysis?.riskScore > 50 ? (
                                                    <span className="inline-flex items-center gap-1.5 bg-orange-500/10 text-orange-400 px-2.5 py-1 rounded-md text-xs font-bold border border-orange-500/20">
                                                        <Activity size={12} /> CRITICAL
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 text-slate-500 px-2.5 py-1 text-xs font-medium">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/50"></span> Normal
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right font-mono text-white font-medium">
                                                {record.heart_rate} <span className="text-slate-600 text-xs">bpm</span>
                                            </td>
                                            <td className="px-6 py-4 text-right font-mono text-cyan-400 font-medium">
                                                {record.oxygen}%
                                            </td>
                                        </tr>
                                    ))}
                                </div>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        {/* --- ABOUT MODAL (New) --- */}
        {showAbout && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-slate-900 border border-slate-700 text-slate-200 p-8 rounded-2xl shadow-2xl max-w-md w-full relative">
                    <button 
                        onClick={() => setShowAbout(false)}
                        className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
                    >
                        <XCircle size={24} />
                    </button>
                    
                    <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                        <Cpu className="text-cyan-400" /> Bio-Gesture Project
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mb-6 uppercase tracking-wider">Version 2.0.4 // Build 2024</p>
                    
                    <div className="space-y-4 text-sm leading-relaxed text-slate-300">
                        <p>
                            This project is an advanced <strong>IoT-based Health Monitoring System</strong> designed to assist paralyzed patients and the elderly.
                        </p>
                        <p>
                            It utilizes wearable sensors to capture real-time vitals (Heart Rate & SpO2) and detects sudden falls using accelerometer data. The system integrates <strong>Artificial Intelligence</strong> to analyze risk scores and predict health anomalies.
                        </p>
                        
                        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 mt-4 space-y-2">
                            <div className="flex items-center gap-2 text-xs font-mono">
                                <Network size={14} className="text-emerald-400" /> 
                                <span>Architecture: ESP32 + Next.js + Firebase</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-mono">
                                <Activity size={14} className="text-rose-400" /> 
                                <span>Sensors: MAX30100 Pulse Oximeter</span>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-mono">
                                <BrainCircuit size={14} className="text-orange-400" /> 
                                <span>AI Model: Decision Tree Classifier</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* --- FALL ALERT OVERLAY (Simplified) --- */}
        {isFall && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md animate-in fade-in duration-200">
             <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,rgba(220,38,38,0.3)_100%)] animate-pulse"></div>
             
             <div className="bg-slate-950 text-white p-10 rounded-[2rem] shadow-2xl text-center border-2 border-red-500 relative max-w-lg w-full overflow-hidden">
               
               <div className="flex justify-between items-center mb-8 border-b border-red-900/50 pb-4">
                  <div className="flex items-center gap-2 text-red-400 font-mono text-sm uppercase">
                    <Activity size={16} className="animate-pulse" /> Emergency Mode
                  </div>
                  <div className="text-slate-400 font-mono text-sm">
                    {fallTimestamp}
                  </div>
               </div>

               <div className="relative mb-8 inline-block">
                 <div className="absolute inset-0 bg-red-500/20 blur-xl rounded-full animate-ping"></div>
                 <div className="bg-red-500/10 w-24 h-24 rounded-full flex items-center justify-center relative z-10 ring-1 ring-red-500">
                   <AlertTriangle size={48} className="text-red-500" />
                 </div>
               </div>
               
               <h1 className="text-4xl font-black mb-2 tracking-tight text-white">FALL DETECTED</h1>
               <p className="text-slate-400 mb-8">Hard impact registered. Initiating safety protocols.</p>

               <button 
                 onClick={() => setShowFallAlert(false)}
                 className="w-full py-4 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors text-lg flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(220,38,38,0.4)]"
               >
                 I AM SAFE - DISMISS <XCircle size={20} />
               </button>
             </div>
           </div>
        )}

      </div>
    </main>
  );
}