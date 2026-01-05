import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { analyzePatientHealth } from "@/lib/healthAI";
import { NextResponse } from "next/server";

let requestCounter = 0;

export async function POST(req) {
  try {
    const data = await req.json();
    requestCounter++;

    const hr = parseFloat(data.heart_rate || 0);
    const spo2 = parseFloat(data.oxygen || 0);
    const fall = parseInt(data.fall_detection || data.fall_status || 0);

    const aiAnalysis = analyzePatientHealth(hr, spo2);

    if (fall === 1) {
      aiAnalysis.prediction = "FALL DETECTED - EMERGENCY";
      aiAnalysis.riskScore = 100;
      aiAnalysis.confidence = "99.9%";
    }

    const record = {
      heart_rate: hr,
      oxygen: spo2,
      fall_status: fall,
      device_name: data.device_name || "ESP32",
      ai_analysis: aiAnalysis,
      timestamp: serverTimestamp(),
    };

    // LOGIC: Save if it's the 3rd request OR if a fall is detected
    if (fall === 1 || requestCounter % 3 === 0) {
      await addDoc(collection(db, "vitals"), record);
      
      // Reset counter only if it was a normal scheduled save
      if (requestCounter >= 3) requestCounter = 0;

      return NextResponse.json({ 
        success: true, 
        stored: true, 
        emergency: fall === 1,
        analysis: aiAnalysis 
      });
    }

    return NextResponse.json({ 
      success: true, 
      stored: false, 
      message: "Data skipped (throttle active)" 
    });

  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}