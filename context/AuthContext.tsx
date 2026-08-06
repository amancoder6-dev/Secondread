'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  auth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  firebaseSignOut,
  sendPasswordResetEmail,
  signInWithPopup,
  GithubAuthProvider,
  GoogleAuthProvider,
  User,
} from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  githubToken: string | null;
  signUpWithEmail: (email: string, pass: string) => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signInWithGoogle: () => Promise<User | null>;
  signInWithGithub: () => Promise<string | null>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  githubToken: null,
  signUpWithEmail: async () => {},
  signInWithEmail: async () => {},
  signInWithGoogle: async () => null,
  signInWithGithub: async () => null,
  resetPassword: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(() => !auth);
  const [githubToken, setGithubToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('secondread_gh_token');
    }
    return null;
  });

  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (currentUser: User | null) => {
      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUpWithEmail = async (email: string, pass: string) => {
    if (!auth) throw new Error('Firebase Auth not initialized');
    await createUserWithEmailAndPassword(auth, email, pass);
  };

  const signInWithEmail = async (email: string, pass: string) => {
    if (!auth) throw new Error('Firebase Auth not initialized');
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const handleSignInWithGoogle = async (): Promise<User | null> => {
    if (!auth) throw new Error('Firebase Auth not initialized');
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return result.user;
  };

  const signInWithGithub = async (): Promise<string | null> => {
    if (!auth) throw new Error('Firebase Auth not initialized');
    const provider = new GithubAuthProvider();
    provider.addScope('repo'); // Read-only access to private repos
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GithubAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken || null;
      if (token) {
        setGithubToken(token);
        localStorage.setItem('secondread_gh_token', token);
      }
      return token;
    } catch (err) {
      console.error('GitHub sign-in error:', err);
      throw err;
    }
  };

  const resetPassword = async (email: string) => {
    if (!auth) throw new Error('Firebase Auth not initialized');
    await sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    if (!auth) return;
    await firebaseSignOut(auth);
    setGithubToken(null);
    localStorage.removeItem('secondread_gh_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        githubToken,
        signUpWithEmail,
        signInWithEmail,
        signInWithGoogle: handleSignInWithGoogle,
        signInWithGithub,
        resetPassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
