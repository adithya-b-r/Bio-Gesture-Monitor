import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { analyzePatientHealth } from "@/lib/healthAI";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const data = await req.json();
    
    // 1. Extract Data (Handling the new 'fall_detection' key)
    const hr = parseFloat(data.heart_rate || 0);
    const spo2 = parseFloat(data.oxygen || 0);
    
    // Check 'fall_detection' first, fallback to 'fall_status' if old format is sent
    const fall = parseInt(data.fall_detection || data.fall_status || 0);

    // 2. AI Analysis
    const aiAnalysis = analyzePatientHealth(hr, spo2);

    // If Fall is detected, override the AI prediction to Emergency
    if (fall === 1) {
      aiAnalysis.prediction = "FALL DETECTED - EMERGENCY";
      aiAnalysis.riskScore = 100;
      aiAnalysis.confidence = "99.9%";
    }

    // 3. Create Database Record
    // We save it as 'fall_status' because your Frontend expects that name
    const record = {
      heart_rate: hr,
      oxygen: spo2,
      fall_status: fall, 
      device_name: data.device_name || "ESP32",
      ai_analysis: aiAnalysis,
      timestamp: serverTimestamp(), // Uses server time for accuracy
    };

    // 4. Save to Firebase
    await addDoc(collection(db, "vitals"), record);

    return NextResponse.json({ success: true, analysis: aiAnalysis });
  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}