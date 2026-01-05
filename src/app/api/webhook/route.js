import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { analyzePatientHealth } from "@/lib/healthAI";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const data = await req.json();
    
    const hr = parseFloat(data.heart_rate || 0);
    const spo2 = parseFloat(data.oxygen || 0);
    const fall = parseInt(data.fall_status || 0);

    const aiAnalysis = analyzePatientHealth(hr, spo2);

    if (fall === 1) {
      aiAnalysis.prediction = "FALL DETECTED - EMERGENCY";
      aiAnalysis.riskScore = 100;
    }

    const record = {
      heart_rate: hr,
      oxygen: spo2,
      fall_status: fall,
      device_name: data.device_name || "ESP32",
      ai_analysis: aiAnalysis,
      timestamp: serverTimestamp(),
    };

    await addDoc(collection(db, "vitals"), record);

    return NextResponse.json({ success: true, analysis: aiAnalysis });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}