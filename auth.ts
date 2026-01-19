import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { getAuth, GoogleAuthProvider, signOut, signInWithRedirect, getRedirectResult, signInAnonymously, signInWithEmailAndPassword } from "firebase/auth";

// --- ENVIRONMENT HELPER ---
const getEnv = (key: string, fallback: string = "") => {
  let value = '';
  try {
      // @ts-ignore
      if (typeof import.meta !== 'undefined' && import.meta.env) {
          // @ts-ignore
          value = import.meta.env[key] || import.meta.env[`VITE_${key}`] || import.meta.env[`NEXT_PUBLIC_${key}`];
      }
  } catch (e) {}

  if (!value && typeof process !== 'undefined' && process.env) {
      value = process.env[key] || process.env[`NEXT_PUBLIC_${key}`] || process.env[`VITE_${key}`];
  }
  return value || fallback;
};

// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
  apiKey: getEnv("FIREBASE_API_KEY"),
  authDomain: getEnv("FIREBASE_AUTH_DOMAIN"),
  projectId: getEnv("FIREBASE_PROJECT_ID"),
  storageBucket: "spain-exam.firebasestorage.app",
  messagingSenderId: "1003807424031",
  appId: "1:1003807424031:web:5cce3ce47b5f7705189f2a",
  measurementId: "G-6R7CVJT70R"
};

let db: any;
let auth: any;

try {
    if (firebaseConfig.apiKey) {
        const app = initializeApp(firebaseConfig, "authApp");
        db = getFirestore(app);
        auth = getAuth(app);
    } else {
        console.warn("Auth: Firebase Config missing (Check Env Vars)");
    }
} catch(e) { 
    console.error("Auth DB/Service Init Error", e); 
}

const KEYS_DOC_ID = "global_keys";
const USED_KEYS_DOC_ID = "used_keys";
const CONFIG_COLLECTION = "config";

const ADMIN_EMAIL = "jonikulovodiljon30@gmail.com"; // STRICT ADMIN CHECK (Google Login)
const ADMIN_USER = "jonikulovodiljon30@gmail.com"; // Manual Login Username
const ADMIN_PASS = "Odilxon06"; // Manual Login Password
const UNLIMITED_KEY = "kite_flyer";
const STORAGE_SESSION = 'lumina_session_v1';

// Default keys
const DEFAULT_KEYS = [
  "kite_flyer", "alpha_2026", "nexus_dev", "silver_lion", "cyber_storm", "blue_orbit"
];

// --- Helper for Local Storage ---
const getLocalKeys = (): string[] => {
    try {
        const stored = localStorage.getItem('lumina_db_keys_v1');
        return stored ? JSON.parse(stored) : DEFAULT_KEYS;
    } catch { return DEFAULT_KEYS; }
};

const getLocalUsedKeys = (): string[] => {
    try {
        const stored = localStorage.getItem('lumina_db_used_v1');
        return stored ? JSON.parse(stored) : [];
    } catch { return []; }
};

// --- Key Management (Hybrid) ---

export const getAllKeys = async (): Promise<string[]> => {
  if (db) {
      try {
          const d = await getDoc(doc(db, CONFIG_COLLECTION, KEYS_DOC_ID));
          if (d.exists()) return d.data().keys || [];
          try { await setDoc(doc(db, CONFIG_COLLECTION, KEYS_DOC_ID), { keys: DEFAULT_KEYS }); } catch {}
          return DEFAULT_KEYS;
      } catch(e) { 
          console.warn("Auth Cloud Error (Falling back to local):", e); 
      }
  }
  return getLocalKeys();
};

export const saveAllKeys = async (keys: string[]) => {
  localStorage.setItem('lumina_db_keys_v1', JSON.stringify(keys));
  if (db) {
      try {
          await setDoc(doc(db, CONFIG_COLLECTION, KEYS_DOC_ID), { keys });
      } catch(e) { console.error("Cloud Key Save Error", e); }
  }
};

export const getUsedKeys = async (): Promise<string[]> => {
  if (db) {
      try {
          const d = await getDoc(doc(db, CONFIG_COLLECTION, USED_KEYS_DOC_ID));
          return d.exists() ? d.data().keys || [] : [];
      } catch(e) {
          console.warn("Cloud Used Keys Error (Falling back to local):", e);
      }
  }
  return getLocalUsedKeys();
};

// --- Auth Validation ---

export const validateAccessToken = async (token: string): Promise<{ valid: boolean; username?: string; error?: string }> => {
  const cleanToken = token.trim();
  
  if (cleanToken === UNLIMITED_KEY) return { valid: true, username: "VIP Student" };

  const allKeys = await getAllKeys();
  const usedKeys = await getUsedKeys();

  if (!allKeys.includes(cleanToken)) {
    return { valid: false, error: "Noto'g'ri kod / Invalid Code" };
  }

  if (usedKeys.includes(cleanToken)) {
    return { valid: false, error: "Bu kod ishlatilgan / Code already used" };
  }

  return { valid: true, username: cleanToken };
};

export const validateAdmin = (user: string, pass: string): boolean => {
  // Manual check always active as fallback/primary for this specific user
  return user === ADMIN_USER && pass === ADMIN_PASS;
};

// --- EMAIL LOGIN (If you migrate to real Firebase Auth) ---
export const loginAdminWithEmail = async (email: string, pass: string) => {
    if (!auth) throw new Error("Firebase Auth not initialized");
    return await signInWithEmailAndPassword(auth, email, pass);
};

// --- UPDATED: GOOGLE ADMIN LOGIN (REDIRECT METHOD) ---

/**
 * Initiates the Google Login flow using Redirect (more stable than Popup).
 * This will navigate the user away from the current page to Google.
 */
export const loginWithGoogle = async (): Promise<void> => {
    if (!auth) {
        alert("Firebase Auth not initialized.");
        return;
    }
    
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: 'select_account'
    });

    try {
        // Redirects the page
        await signInWithRedirect(auth, provider);
    } catch (error: any) {
        console.error("Google Login Redirect Error:", error.message);
        if (error.code === 'auth/unauthorized-domain') {
            alert("Configuration Error: This domain is not authorized for Google Login. Please add it in the Firebase Console > Authentication > Settings > Authorized Domains.");
        } else {
            alert("Login Error: " + error.message);
        }
    }
};

/**
 * Checks if the user has returned from a Google Redirect login.
 * Should be called when the app mounts.
 */
export const checkRedirectResult = async (): Promise<{success: boolean, user?: string, error?: string} | null> => {
    if (!auth) return null;

    try {
        const result = await getRedirectResult(auth);
        if (!result) return null; // No redirect happened

        const user = result.user;
        
        // Strict Admin Check
        if (user.email === ADMIN_EMAIL) {
             console.log("Admin Logged In via Redirect:", user.email);
             return { success: true, user: user.email };
        } else {
             await signOut(auth);
             return { success: false, error: "Kirish Rad etildi! Bu email Admin emas." };
        }
    } catch (error: any) {
        console.error("Redirect Result Error:", error);
        return { success: false, error: error.message };
    }
};

/**
 * Ensures a Firebase user session exists (Anonymous or otherwise) 
 * to satisfy Firestore Security Rules that require 'auth != null'.
 */
export const ensureFirebaseSession = async () => {
    if (auth && !auth.currentUser) {
        try {
            console.log("Re-establishing anonymous session for Firestore...");
            await signInAnonymously(auth);
        } catch(e: any) {
            if (e.code === 'auth/admin-restricted-operation') {
                console.warn("Anonymous auth is disabled in Firebase Console. Falling back to Local Mode. Cloud features may be limited.");
            } else {
                console.error("Auto-auth failed", e);
            }
        }
    }
};


// --- Session Management ---

export const loginUser = async (token: string, isAdmin = false, language: string = 'es') => {
  const sessionData = { 
      token: token.trim(), 
      isAdmin, 
      language 
  };
  localStorage.setItem(STORAGE_SESSION, JSON.stringify(sessionData));

  // --- ENSURE AUTH FOR FIRESTORE PERMISSIONS ---
  if (auth && !auth.currentUser) {
      try {
          console.log("Authenticating anonymously for Firestore access...");
          await signInAnonymously(auth);
      } catch (e: any) {
          if (e.code === 'auth/admin-restricted-operation') {
             console.warn("Anonymous login disabled. Skipping Cloud Auth.");
          } else {
             console.error("Anonymous login failed", e);
          }
      }
  }

  // Sync used keys
  if (!isAdmin && token.trim() !== UNLIMITED_KEY) {
      // 1. Local
      const localUsed = getLocalUsedKeys();
      if (!localUsed.includes(token.trim())) {
          localUsed.push(token.trim());
          localStorage.setItem('lumina_db_used_v1', JSON.stringify(localUsed));
      }

      // 2. Cloud
      if (db && auth && auth.currentUser) {
        try {
            const currentUsed = await getUsedKeys(); 
            if (!currentUsed.includes(token.trim())) {
                const newUsed = [...currentUsed, token.trim()];
                await setDoc(doc(db, CONFIG_COLLECTION, USED_KEYS_DOC_ID), { keys: newUsed });
            }
        } catch(e) { console.error("Failed to mark key used in Cloud", e); }
      }
  }
};

export const getStoredSession = () => {
  const sessionStr = localStorage.getItem(STORAGE_SESSION);
  if (!sessionStr) return null;
  try {
    const session = JSON.parse(sessionStr);
    return { 
        valid: true, 
        username: session.token, 
        isAdmin: session.isAdmin,
        language: session.language || 'es'
    };
  } catch (e) {
    return null;
  }
};

export const logoutUser = async () => {
  localStorage.removeItem(STORAGE_SESSION);
  if (auth) {
      try {
          await signOut(auth);
      } catch(e) { console.log("Firebase Signout err", e); }
  }
};

export const resetUsedKeys = async () => {
  localStorage.setItem('lumina_db_used_v1', JSON.stringify([]));
  if (db && auth && auth.currentUser) {
      try {
        await setDoc(doc(db, CONFIG_COLLECTION, USED_KEYS_DOC_ID), { keys: [] });
      } catch(e) {}
  }
};