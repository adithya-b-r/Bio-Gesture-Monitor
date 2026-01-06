# 🩺 Bio-Gesture Monitor G2

**Advanced IoT-based Health Monitoring System for Paralyzed Patients and the Elderly**

A real-time health monitoring solution that combines wearable sensors, fall detection, and AI-powered health analysis to provide continuous care and emergency response capabilities.

---

## 📸 Screenshots

### 🏠 Home Dashboard
![Home Dashboard](./images/home-dashboard.png)
*Real-time monitoring interface showing heart rate, SpO2 levels, and AI health analysis*

### 🚨 Fall Detection Alert
![Fall Detection Alert](./images/fall-detection-alert.png)
*Emergency alert system triggered when a fall is detected*

### ℹ️ About System
![About System](./images/about-system.png)
*System information and project details*

### 🔧 Device Hardware
![Device Hardware](./images/device-pic.png)
*ESP32 microcontroller with MAX30100 pulse oximeter sensor*

### 📊 Blynk Dashboard
![Blynk Dashboard](./images/blynk-dashboard.png)
*Mobile monitoring dashboard via Blynk IoT platform*

---

## ✨ Features

- **Real-Time Vital Monitoring**
  - Heart Rate (BPM) tracking
  - Blood Oxygen (SpO2) level measurement
  - Live data updates via Firebase

- **Fall Detection System**
  - Accelerometer-based fall detection
  - Instant emergency alerts
  - Automatic notification system

- **AI Health Analysis**
  - Risk score calculation (0-100)
  - Health status prediction (Normal/Caution/Critical)
  - Confidence level reporting
  - Pattern-based anomaly detection

- **Historical Data Tracking**
  - Stores last 50 vital readings
  - Grouped by date for easy analysis
  - Export-ready data format

- **Modern Web Interface**
  - Responsive design for mobile and desktop
  - Real-time updates without page refresh
  - Dark mode optimized UI
  - Accessible and user-friendly

---

## 🏗️ System Architecture


![Blynk Dashboard](./images/system-flow.png)


Notes:
- Sensor devices (ESP32) send telemetry to the Blynk Cloud.
- Blynk's Webhook feature forwards those payloads to the Next.js API route at `src/app/api/webhook/route.js`.
- The Next.js API receives the webhook POST and writes the readings to Firebase Firestore via `src/lib/firebase.js`.
- The dashboard (Next.js) reads data from Firestore for real-time UI and AI analysis.

### Technology Stack

**Frontend:**
- Next.js 16.1.1 (React 19)
- TailwindCSS 4
- Lucide React Icons
- Firebase SDK 12.7.0

**Backend:**
- Firebase Firestore (Real-time Database)
- Next.js API Routes
- Custom AI Health Analysis Engine

**Hardware:**
- ESP32 Microcontroller
- MAX30100 Pulse Oximeter Sensor
- MPU6050/ADXL345 Accelerometer
- IoT connectivity via WiFi

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Firebase account (for database)
- ESP32 hardware setup (optional, for live data)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/adithya-b-r/Bio-Gesture-Monitor.git
   cd Bio-Gesture-Monitor
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Configure Firebase**
   - Create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
   - Enable Firestore Database
   - Copy your Firebase config credentials
   - Update `src/lib/firebase.js` with your credentials

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open the application**
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - The dashboard will load and listen for incoming sensor data

---

## 📡 API Endpoints

### POST `/api/webhook`

Receives sensor data forwarded by the Blynk Webhook (from Blynk Cloud) and stores it in Firebase Firestore. The webhook is handled by the Next.js API route at `src/app/api/webhook/route.js`, which writes incoming payloads to Firestore via `src/lib/firebase.js`.

**Request Body:**
```json
{
  "heart_rate": 75,
  "oxygen": 98,
  "fall_status": 0,
  "device_name": "ESP32-Device-01"
}
```

**Response:**
```json
{
  "success": true,
  "stored": true,
  "alert": "FALL" // Only when fall_status = 1
}
```

**Features:**
- 2-second throttling for normal readings
- Immediate storage for fall detection events
- Automatic AI health analysis
- Timestamp generation

---

## 🤖 AI Health Analysis Engine

The system uses a decision-tree-like algorithm to analyze vital signs:

**Risk Scoring System:**
- Heart Rate Analysis:
  - Dangerously abnormal (<50 or >110 bpm): +40 points
  - Moderately abnormal (50-60 or 100-110 bpm): +20 points
  
- SpO2 Analysis:
  - Critical (<85%): +50 points
  - Low (85-90%): +30 points
  - Slightly low (90-95%): +10 points

**Health Predictions:**
- **Risk Score 0-30:** Normal / Healthy (92% confidence)
- **Risk Score 31-60:** Abnormal / Caution (88% confidence)
- **Risk Score 61+:** Critical Warning (99% confidence)
- **Fall Detected:** Emergency Mode (100 risk score)

---

## 🔧 Hardware Setup

### Components Required
- ESP32 Development Board
- MAX30100 Pulse Oximeter Sensor
- MPU6050 or ADXL345 Accelerometer
- Connecting wires
- Power supply (Battery or USB)

### Sensor Connections

**MAX30100 (I2C):**
- VCC → 3.3V
- GND → GND
- SCL → GPIO 22
- SDA → GPIO 21

**Accelerometer (I2C):**
- VCC → 3.3V
- GND → GND
- SCL → GPIO 22 (shared)
- SDA → GPIO 21 (shared)

### ESP32 Code Configuration
Update WiFi and Firebase credentials in your ESP32 sketch:
```cpp
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";
const char* serverUrl = "https://your-app.vercel.app/api/webhook";
```

---

## 📱 Mobile Integration

The system supports Blynk IoT platform integration for mobile monitoring:
- Real-time data visualization
- Push notifications for emergencies
- Remote monitoring capability
- Historical data charts

---

## 🧪 Testing the System

### Simulate Sensor Data
Click the **"TEST SIGNAL"** button in the dashboard to generate random vital readings:
- Random heart rate: 50-120 bpm
- Random SpO2: 80-100%
- 20% chance of fall detection trigger

### Real Hardware Testing
1. Power on your ESP32 device
2. Ensure WiFi connection is established
3. Place finger on MAX30100 sensor
4. Monitor real-time updates on dashboard
5. Simulate fall detection by shaking the device

---

## 📊 Data Storage

All vital data is stored in Firebase Firestore with the following structure:

```javascript
{
  heart_rate: 75,
  oxygen: 98,
  fall_status: 0,
  device_name: "ESP32",
  ai_analysis: {
    prediction: "Normal / Healthy",
    confidence: "92.0%",
    riskScore: 15,
    timestamp: "2024-01-06T08:30:00.000Z"
  },
  timestamp: Firestore.ServerTimestamp
}
```

---

## 🎨 UI/UX Features

- **Gradient Effects:** Smooth color transitions for visual appeal
- **Responsive Layout:** Mobile-first design approach
- **Real-time Animations:** Pulsing indicators and smooth transitions
- **Accessibility:** WCAG compliant color contrasts
- **Dark Theme:** Eye-friendly dark mode by default
- **Status Indicators:** Visual cues for system health

---

## 🛡️ Security & Privacy

- All data transmitted over HTTPS
- Firebase security rules for data protection
- No personal identifiable information stored
- Client-side data validation
- Rate limiting on API endpoints

---

## 🔮 Future Enhancements

- [ ] Multi-patient support
- [ ] SMS/Email emergency notifications
- [ ] ECG signal monitoring
- [ ] Temperature sensor integration
- [ ] Machine learning model for better predictions
- [ ] Mobile app (iOS/Android)
- [ ] Export data to PDF reports
- [ ] Integration with hospital systems

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👨‍💻 Author

**Adithya B R**

- GitHub: [@adithya-b-r](https://github.com/adithya-b-r)
- Project Link: [https://github.com/adithya-b-r/Bio-Gesture-Monitor](https://github.com/adithya-b-r/Bio-Gesture-Monitor)

---

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Firebase for real-time database capabilities
- Lucide React for beautiful icons
- TailwindCSS for utility-first styling
- Open-source community for inspiration

---

<div align="center">
  <strong>Built with ❤️ for Better Healthcare</strong>
  <br>
  <sub>Version 2.0.4 // Build 2026</sub>
</div>
