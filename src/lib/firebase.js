import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBGVpEVL-08rkuB07t_bvNl5RSfArR-3Ug",
  authDomain: "my-health-app-fd1ac.firebaseapp.com",
  projectId: "my-health-app-fd1ac",
  storageBucket: "my-health-app-fd1ac.firebasestorage.app",
  messagingSenderId: "548705401804",
  appId: "1:548705401804:web:2ce9952d43a965a8c0fb69"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { db };