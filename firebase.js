/* Skillo: the Firebase SDK and the three handles every page needs.
   Same Firebase project (skillo-2ac36), same collections, same rules as before. */

// Firebase 10.12.2 as ES modules. No npm, no build step, nothing to install.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, query, where, serverTimestamp, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { FIREBASE } from "./data.js";

// Firebase handles, created once for the whole site.
const fb = initializeApp(FIREBASE), db = getFirestore(fb), auth = getAuth(fb);

// Resolves once with the signed-in Firebase user (or null), so every page waits for auth first.
const authReady = new Promise(r => { const un = onAuthStateChanged(auth, u => { un(); r(u); }); });

export { db, auth, authReady };
export { collection, doc, getDoc, getDocs, setDoc, addDoc, updateDoc, query, where, serverTimestamp, writeBatch };
export { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updatePassword, reauthenticateWithCredential, EmailAuthProvider };
