// ============================================
// Firebase Configuration
// ============================================
/*
 * FIREBASE SETUP INSTRUCTIONS:
 *
 * 1. Go to https://console.firebase.google.com/
 * 2. Create a new project or select an existing one
 * 3. Enable Firestore Database:
 *    - Go to "Firestore Database" in the left menu
 *    - Click "Create database"
 *    - Start in "Test mode" (for development) or "Production mode"
 *    - Choose a location for your database
 *
 * 4. Get your Firebase configuration:
 *    - Go to Project Settings (gear icon)
 *    - Scroll down to "Your apps"
 *    - Click the web icon (</>) to add a web app
 *    - Register your app and copy the config object
 *
 * 5. Replace the placeholder values below with your actual Firebase config:
 *
 * ⚠️ SECURITY NOTE:
 *    - For production, consider using environment variables or Firebase Hosting
 *    - Never commit real API keys to public repositories
 *    - Use Firestore security rules to protect your data
 */

// Import Firebase functions from the modular SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB013cCGWMjSsco0s2JaGs7xlUrrPzGb1w",
  authDomain: "eslexam.firebaseapp.com",
  projectId: "eslexam",
  storageBucket: "eslexam.firebasestorage.app",
  messagingSenderId: "511801200194",
  appId: "1:511801200194:web:def22bf4beb6d0485567db",
  measurementId: "G-0QZHZNVYYE",
};

// Initialize Firebase
let app;
let db;
try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  console.log("Firebase initialized successfully");
  console.log("Firestore initialized successfully");

  // Export for use in script.js
  window.firebaseApp = app;
  window.firestoreDb = db;
  window.firestoreFunctions = {
    collection,
    addDoc,
    getDocs,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp,
  };
} catch (error) {
  console.error("Error initializing Firebase:", error);
}
