import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  signInWithPopup,
  GithubAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  getDocs,
  orderBy,
} from 'firebase/firestore';

let db: any = null;
let auth: any = null;

try {
  const firebaseConfig = require('../firebase-applet-config.json');
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId || undefined);
  auth = getAuth(app);
} catch {
  if (typeof window !== 'undefined') {
    console.info('Firebase project configuration pending provisioning.');
  }
}

export {
  db,
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  firebaseSignOut,
  sendPasswordResetEmail,
  signInWithPopup,
  GithubAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
};
export type { User };

export async function signInWithGoogle(): Promise<User | null> {
  if (!auth) throw new Error('Firebase Auth not initialized');
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  return result.user;
}

export interface LeadPayload {
  email: string;
  source: string;
  pricingTier?: string;
  honeypot?: string;
  userId?: string;
}

export interface LeadItem {
  id?: string;
  email: string;
  source: string;
  pricingTier?: string;
  timestamp: string;
  userId?: string;
}

export async function submitLead(payload: LeadPayload): Promise<{ success: boolean; message?: string }> {
  if (payload.honeypot) {
    return { success: true };
  }

  const timestamp = new Date().toISOString();
  const leadData: LeadItem = {
    email: payload.email.trim().toLowerCase(),
    source: payload.source || 'hero_cta',
    pricingTier: payload.pricingTier || 'none',
    timestamp,
  };

  if (payload.userId) {
    leadData.userId = payload.userId;
  }

  if (db) {
    try {
      await addDoc(collection(db, 'leads'), leadData);
      return { success: true };
    } catch (err: any) {
      console.error('Firestore lead submission error:', err);
      saveLocally(leadData);
      return { success: true };
    }
  } else {
    saveLocally(leadData);
    return { success: true };
  }
}

export interface BriefingRecord {
  id?: string;
  userId: string;
  repoUrl: string;
  isPrivate: boolean;
  findings: any[];
  createdAt: string;
}

export async function saveUserBriefing(briefing: BriefingRecord): Promise<boolean> {
  if (!db) return false;
  try {
    await addDoc(collection(db, 'briefings'), briefing);
    return true;
  } catch (err) {
    console.error('Error saving user briefing:', err);
    return false;
  }
}

export async function getUserBriefings(userId: string): Promise<BriefingRecord[]> {
  if (!db || !userId) return [];
  try {
    const q = query(
      collection(db, 'briefings'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(docSnapshot => ({ id: docSnapshot.id, ...docSnapshot.data() } as BriefingRecord));
  } catch (err) {
    console.error('Error fetching user briefings:', err);
    return [];
  }
}

/* Launch HQ Settings & Leads Management */
export interface LaunchHQSettings {
  ownerUid: string;
  ownerEmail?: string;
  claimedAt: string;
  liveUrl?: string;
  checklist?: Record<string, boolean>;
  visitors?: number;
}

export async function claimOrVerifyOwner(user: User): Promise<{ isOwner: boolean; settings?: LaunchHQSettings }> {
  if (!db) {
    // Local fallback mode
    const stored = localStorage.getItem('secondread_hq_settings');
    if (!stored) {
      const initial: LaunchHQSettings = {
        ownerUid: user.uid,
        ownerEmail: user.email || undefined,
        claimedAt: new Date().toISOString(),
        liveUrl: '',
        checklist: {},
        visitors: 0,
      };
      localStorage.setItem('secondread_hq_settings', JSON.stringify(initial));
      return { isOwner: true, settings: initial };
    } else {
      const parsed: LaunchHQSettings = JSON.parse(stored);
      if (parsed.ownerUid === user.uid) {
        return { isOwner: true, settings: parsed };
      }
      return { isOwner: false };
    }
  }

  try {
    const docRef = doc(db, 'settings', 'launch_hq');
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      const initial: LaunchHQSettings = {
        ownerUid: user.uid,
        ownerEmail: user.email || undefined,
        claimedAt: new Date().toISOString(),
        liveUrl: '',
        checklist: {},
        visitors: 0,
      };
      await setDoc(docRef, initial);
      return { isOwner: true, settings: initial };
    } else {
      const data = docSnap.data() as LaunchHQSettings;
      if (data.ownerUid === user.uid) {
        return { isOwner: true, settings: data };
      }
      return { isOwner: false, settings: data };
    }
  } catch (err) {
    console.error('Error verifying owner in Firestore:', err);
    return { isOwner: false };
  }
}

export async function updateLaunchHQSettings(updates: Partial<LaunchHQSettings>): Promise<boolean> {
  if (!db) {
    const stored = localStorage.getItem('secondread_hq_settings');
    if (stored) {
      const parsed = JSON.parse(stored);
      const updated = { ...parsed, ...updates };
      localStorage.setItem('secondread_hq_settings', JSON.stringify(updated));
      return true;
    }
    return false;
  }
  try {
    const docRef = doc(db, 'settings', 'launch_hq');
    await updateDoc(docRef, updates);
    return true;
  } catch (err) {
    console.error('Error updating Launch HQ settings:', err);
    return false;
  }
}

export function subscribeLeads(onUpdate: (leads: LeadItem[]) => void): () => void {
  if (!db) {
    const loadLocalLeads = () => {
      try {
        const local = JSON.parse(localStorage.getItem('secondread_leads') || '[]');
        onUpdate(local.reverse());
      } catch {
        onUpdate([]);
      }
    };
    loadLocalLeads();
    const interval = setInterval(loadLocalLeads, 3000);
    return () => clearInterval(interval);
  }

  const q = query(collection(db, 'leads'), orderBy('timestamp', 'desc'));
  const unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      const leads = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as LeadItem[];
      
      // Also combine local fallback leads if any exist
      let localLeads: LeadItem[] = [];
      try {
        localLeads = JSON.parse(localStorage.getItem('secondread_leads') || '[]');
      } catch {}
      
      // Merge unique emails
      const existingEmails = new Set(leads.map(l => l.email));
      const filteredLocal = localLeads.filter(l => !existingEmails.has(l.email));
      
      onUpdate([...leads, ...filteredLocal]);
    },
    (err) => {
      console.error('Firestore leads subscription error:', err);
      // Fallback to local leads
      try {
        const local = JSON.parse(localStorage.getItem('secondread_leads') || '[]');
        onUpdate(local.reverse());
      } catch {
        onUpdate([]);
      }
    }
  );

  return unsubscribe;
}

function saveLocally(data: any) {
  if (typeof window === 'undefined') return;
  try {
    const existing = JSON.parse(localStorage.getItem('secondread_leads') || '[]');
    existing.push(data);
    localStorage.setItem('secondread_leads', JSON.stringify(existing));
  } catch (e) {
    console.error('Error saving local lead:', e);
  }
}

