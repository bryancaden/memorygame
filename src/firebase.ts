import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC8USomwxx62LG-RxrTpj75FNCYcVFtaOg",
  authDomain: "engaged-cathode-zrtgb.firebaseapp.com",
  projectId: "engaged-cathode-zrtgb",
  storageBucket: "engaged-cathode-zrtgb.firebasestorage.app",
  messagingSenderId: "683945979389",
  appId: "1:683945979389:web:dde6c3575ba6e565f3fd94"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with specific databaseId
const db = getFirestore(app, "ai-studio-a7d50964-eb5c-440f-8d92-ba480bec1d59");

const auth = getAuth(app);

export { app, db, auth };
