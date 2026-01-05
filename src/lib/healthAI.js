export function analyzePatientHealth(hr, spo2) {
  let riskScore = 0;
  let prediction = "Stable";
  let confidence = 0.95;

  if (hr < 50 || hr > 110) riskScore += 40;
  else if (hr < 60 || hr > 100) riskScore += 20;

  if (spo2 < 85) riskScore += 50;
  else if (spo2 < 90) riskScore += 30;
  else if (spo2 < 95) riskScore += 10;

  if (riskScore > 60) {
    prediction = "Critical Warning";
    confidence = 0.99;
  } else if (riskScore > 30) {
    prediction = "Abnormal / Caution";
    confidence = 0.88;
  } else {
    prediction = "Normal / Healthy";
    confidence = 0.92;
  }

  return {
    prediction,
    confidence: (confidence * 100).toFixed(1) + "%",
    riskScore,
    timestamp: new Date().toISOString()
  };
}