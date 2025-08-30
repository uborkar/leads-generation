// src/firebase.js
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCX7XcigAb57Ni5vTp9Y-FD_4BIDnxGf8g",
  authDomain: "leadmanagementsystem-d7023.firebaseapp.com",
  databaseURL: "https://leadmanagementsystem-d7023-default-rtdb.firebaseio.com",
  projectId: "leadmanagementsystem-d7023",
  storageBucket: "leadmanagementsystem-d7023.firebasestorage.app",
  messagingSenderId: "1069125729857",
  appId: "1:1069125729857:web:3b7cf009a7f34e4d8f90c0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
const database = getDatabase(app);

export { database, app };