/**
 * ============================================
 * File: firebase-config.js
 * Location: js/firebase-config.js
 * Purpose: Firebase Configuration and Initialization
 * ============================================
 *
 * Firebase Configuration and Initialization
 * GYM Management System
 *
 * Instructions:
 * 1. Replace the firebaseConfig object with your Firebase project credentials
 * 2. Get your config from: Firebase Console > Project Settings > Your apps
 */

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDsyf-E01vfFYnr39gK9JaWjzYhJTPBsY8",
  authDomain: "gym-managment-9faf5.firebaseapp.com",
  projectId: "gym-managment-9faf5",
  storageBucket: "gym-managment-9faf5.firebasestorage.app",
  messagingSenderId: "762803413025",
  appId: "1:762803413025:web:dcc9b2ffee6fb88d9f0360",
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize Firebase Services
const auth = firebase.auth();
const db = firebase.firestore();

// Enable offline persistence for Firestore
db.enablePersistence().catch((err) => {
  if (err.code == "failed-precondition") {
    console.log("Multiple tabs open, persistence enabled in first tab only");
  } else if (err.code == "unimplemented") {
    console.log("Browser does not support offline persistence");
  }
});

// Firebase timestamp helper
const timestamp = firebase.firestore.FieldValue.serverTimestamp;

// Collection references (for easy access throughout the app)
const collections = {
  users: db.collection("users"),
  members: db.collection("members"),
  bills: db.collection("bills"),
  notifications: db.collection("notifications"),
  logs: db.collection("logs"),
};

// Make variables globally available
window.auth = auth;
window.db = db;
window.timestamp = timestamp;
window.collections = collections;

console.log("Firebase initialized successfully");
