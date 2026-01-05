import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from "firebase/firestore";
import { analyzePatientHealth } from "@/lib/healthAI";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const data = await req.json();
    
    const hr = parseFloat(data.heart_rate || 0);
    const spo2 = parseFloat(data.oxygen || 0);
    const fall = parseInt(data.fall_detection || data.fall_status || 0);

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

    // 1. EMERGENCY: Always save immediately if a fall is detected
    if (fall === 1) {
      await addDoc(collection(db, "vitals"), record);
      return NextResponse.json({ success: true, stored: true, alert: "FALL" });
    }

    // 2. THROTTLE: Check database for the last entry time
    const vitalsRef = collection(db, "vitals");
    const q = query(vitalsRef, orderBy("timestamp", "desc"), limit(1));
    const querySnapshot = await getDocs(q);

    let shouldSave = true;

    if (!querySnapshot.empty) {
      const lastDoc = querySnapshot.docs[0].data();
      // Get last timestamp in milliseconds
      const lastTime = lastDoc.timestamp?.toDate().getTime() || 0;
      const currentTime = Date.now();
      
      // Update check: 2000ms = 2 seconds
      if (currentTime - lastTime < 2000) {
        shouldSave = false;
      }
    }

    if (shouldSave) {
      await addDoc(collection(db, "vitals"), record);
      return NextResponse.json({ success: true, stored: true });
    }

    return NextResponse.json({ success: true, stored: false, message: "Throttled: Saved within last 2s" });

  } catch (error) {
    console.error("Webhook Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}