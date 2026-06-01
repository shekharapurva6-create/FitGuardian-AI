import { initializeApp, getApps, getApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword as fbSignInWithEmail,
  createUserWithEmailAndPassword as fbCreateUserWithEmail,
  signOut as fbSignOut,
  onAuthStateChanged as fbOnAuthStateChanged,
  signInWithPopup as fbSignInWithPopup,
  GoogleAuthProvider
} from "firebase/auth";
import { 
  getFirestore, 
  doc as fbDoc, 
  setDoc as fbSetDoc, 
  getDoc as fbGetDoc, 
  collection as fbCollection,
  addDoc as fbAddDoc,
  query as fbQuery,
  where as fbWhere,
  getDocs as fbGetDocs
} from "firebase/firestore";

// Firebase Configurations
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.firebaseapp.com`,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}.appspot.com`,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Check if we should use mock fallbacks (keys missing or incomplete)
const isFirebaseConfigured = 
  !!firebaseConfig.apiKey && 
  !!firebaseConfig.projectId;

let app: any;
let auth: any;
let db: any;
let isMocked = false;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    isMocked = false;
  } catch (error) {
    console.warn("Failed to initialize active Firebase. Falling back to local sandbox simulator:", error);
    isMocked = true;
  }
} else {
  isMocked = true;
}

// ----------------------------------------------------
// HIGH-FIDELITY FIREBASE SANDBOX SIMULATOR (MOCK ENGINE)
// ----------------------------------------------------

interface MockUser {
  uid: string;
  email: string;
  displayName: string;
  emailVerified: boolean;
  metadata: {
    creationTime: string;
    lastSignInTime: string;
  };
}

class MockAuth {
  private listeners: Function[] = [];
  private currentUser: MockUser | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      const savedUser = localStorage.getItem("fitguardian_mock_user");
      if (savedUser) {
        this.currentUser = JSON.parse(savedUser);
      }
    }
  }

  getCurrentUser() {
    return this.currentUser;
  }

  notify() {
    this.listeners.forEach(cb => cb(this.currentUser));
  }

  async signInWithEmailAndPassword(email: string, pass: string) {
    await new Promise(resolve => setTimeout(resolve, 800));
    const user: MockUser = {
      uid: "mock-user-1234",
      email: email || "trainer@fitguardian.ai",
      displayName: email ? email.split('@')[0] : "Champion Athlete",
      emailVerified: true,
      metadata: {
        creationTime: new Date().toISOString(),
        lastSignInTime: new Date().toISOString()
      }
    };
    this.currentUser = user;
    localStorage.setItem("fitguardian_mock_user", JSON.stringify(user));
    this.notify();
    return { user };
  }

  async createUserWithEmailAndPassword(email: string, pass: string) {
    await new Promise(resolve => setTimeout(resolve, 800));
    const user: MockUser = {
      uid: `mock-user-${Math.floor(Math.random() * 100000)}`,
      email: email,
      displayName: email.split('@')[0],
      emailVerified: true,
      metadata: {
        creationTime: new Date().toISOString(),
        lastSignInTime: new Date().toISOString()
      }
    };
    this.currentUser = user;
    localStorage.setItem("fitguardian_mock_user", JSON.stringify(user));
    this.notify();
    return { user };
  }

  async signInWithPopup(provider: any) {
    await new Promise(resolve => setTimeout(resolve, 600));
    const user: MockUser = {
      uid: "mock-google-user-9999",
      email: "athlete@gmail.com",
      displayName: "Google Athlete",
      emailVerified: true,
      metadata: {
        creationTime: new Date().toISOString(),
        lastSignInTime: new Date().toISOString()
      }
    };
    this.currentUser = user;
    localStorage.setItem("fitguardian_mock_user", JSON.stringify(user));
    this.notify();
    return { user };
  }

  async signOut() {
    await new Promise(resolve => setTimeout(resolve, 300));
    this.currentUser = null;
    localStorage.removeItem("fitguardian_mock_user");
    this.notify();
  }

  onAuthStateChanged(callback: Function) {
    this.listeners.push(callback);
    // Initial call
    callback(this.currentUser);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }
}

class MockFirestore {
  private getStore() {
    if (typeof window === 'undefined') return {};
    const store = localStorage.getItem("fitguardian_mock_firestore");
    return store ? JSON.parse(store) : {};
  }

  private saveStore(store: object) {
    if (typeof window !== 'undefined') {
      localStorage.setItem("fitguardian_mock_firestore", JSON.stringify(store));
    }
  }

  async getDoc(collectionPath: string, docId: string) {
    await new Promise(resolve => setTimeout(resolve, 200));
    const store = this.getStore();
    const data = store[`${collectionPath}/${docId}`] || null;
    return {
      exists: () => !!data,
      data: () => data,
      id: docId
    };
  }

  async setDoc(collectionPath: string, docId: string, data: any, options?: { merge?: boolean }) {
    await new Promise(resolve => setTimeout(resolve, 300));
    const store = this.getStore();
    const path = `${collectionPath}/${docId}`;
    
    if (options?.merge && store[path]) {
      store[path] = { ...store[path], ...data, updatedAt: new Date().toISOString() };
    } else {
      store[path] = { ...data, id: docId, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    }
    
    this.saveStore(store);
  }

  async addDoc(collectionPath: string, data: any) {
    await new Promise(resolve => setTimeout(resolve, 300));
    const id = `mock-doc-${Math.floor(Math.random() * 1000000)}`;
    const store = this.getStore();
    const path = `${collectionPath}/${id}`;
    store[path] = { ...data, id, createdAt: new Date().toISOString() };
    this.saveStore(store);
    return { id };
  }

  async getDocs(collectionPath: string, queryConditions?: { field: string, operator: string, value: any }[]) {
    await new Promise(resolve => setTimeout(resolve, 200));
    const store = this.getStore();
    const results: any[] = [];
    
    Object.keys(store).forEach(key => {
      if (key.startsWith(`${collectionPath}/`)) {
        const item = store[key];
        let matches = true;
        if (queryConditions) {
          queryConditions.forEach(cond => {
            if (cond.field === "userId" && item.userId !== cond.value) matches = false;
          });
        }
        if (matches) results.push({ id: item.id, data: () => item });
      }
    });
    
    return {
      docs: results,
      empty: results.length === 0,
      forEach: (callback: Function) => results.forEach(callback)
    };
  }
}

const mockAuth = new MockAuth();
const mockDb = new MockFirestore();

// ----------------------------------------------------
// EXPORT UNIFIED APP INTERFACES
// ----------------------------------------------------

export { isMocked };

// Unified auth wrappers
export const signInWithEmail = async (email: string, pass: string) => {
  if (isMocked) {
    return mockAuth.signInWithEmailAndPassword(email, pass);
  } else {
    return fbSignInWithEmail(auth, email, pass);
  }
};

export const signUpWithEmail = async (email: string, pass: string) => {
  if (isMocked) {
    return mockAuth.createUserWithEmailAndPassword(email, pass);
  } else {
    return fbCreateUserWithEmail(auth, email, pass);
  }
};

export const logout = async () => {
  if (isMocked) {
    return mockAuth.signOut();
  } else {
    return fbSignOut(auth);
  }
};

export const signInWithGoogle = async () => {
  if (isMocked) {
    return mockAuth.signInWithPopup(null);
  } else {
    const provider = new GoogleAuthProvider();
    return fbSignInWithPopup(auth, provider);
  }
};

export const subscribeToAuth = (callback: Function) => {
  if (isMocked) {
    return mockAuth.onAuthStateChanged(callback);
  } else {
    return fbOnAuthStateChanged(auth, (user) => {
      callback(user);
    });
  }
};

// Unified firestore wrappers
export const getProfile = async (uid: string) => {
  if (isMocked) {
    const res = await mockDb.getDoc("profiles", uid);
    return res.exists() ? res.data() : null;
  } else {
    const docRef = fbDoc(db, "profiles", uid);
    const snap = await fbGetDoc(docRef);
    return snap.exists() ? snap.data() : null;
  }
};

export const saveProfile = async (uid: string, data: any) => {
  if (isMocked) {
    return mockDb.setDoc("profiles", uid, data, { merge: true });
  } else {
    const docRef = fbDoc(db, "profiles", uid);
    return fbSetDoc(docRef, data, { merge: true });
  }
};

export const getAssessment = async (uid: string) => {
  if (isMocked) {
    const res = await mockDb.getDoc("assessments", uid);
    return res.exists() ? res.data() : null;
  } else {
    const docRef = fbDoc(db, "assessments", uid);
    const snap = await fbGetDoc(docRef);
    return snap.exists() ? snap.data() : null;
  }
};

export const saveAssessment = async (uid: string, data: any) => {
  if (isMocked) {
    return mockDb.setDoc("assessments", uid, data, { merge: true });
  } else {
    const docRef = fbDoc(db, "assessments", uid);
    return fbSetDoc(docRef, data, { merge: true });
  }
};

export const addWorkoutSession = async (session: any) => {
  if (isMocked) {
    return mockDb.addDoc("workout_sessions", session);
  } else {
    const colRef = fbCollection(db, "workout_sessions");
    return fbAddDoc(colRef, session);
  }
};

export const getWorkoutHistory = async (uid: string) => {
  if (isMocked) {
    const res = await mockDb.getDocs("workout_sessions", [{ field: "userId", operator: "==", value: uid }]);
    return res.docs.map(d => d.data());
  } else {
    const colRef = fbCollection(db, "workout_sessions");
    const q = fbQuery(colRef, fbWhere("userId", "==", uid));
    const snap = await fbGetDocs(q);
    const history: any[] = [];
    snap.forEach((doc: any) => history.push(doc.data()));
    return history;
  }
};
