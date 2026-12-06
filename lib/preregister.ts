"use client";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";

const PREREG = "preregistrations";
const COUNTER = "stats/counter";

export type PreregisterResult =
  | { status: "ok" }
  | { status: "duplicate" }
  | { status: "error"; message: string };

/** SHA-256 hex of the lowercased email — used as a deterministic doc ID. */
async function hashEmail(email: string): Promise<string> {
  const data = new TextEncoder().encode(email);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Register an email for the closed beta.
 *
 * Design notes (Firebase Spark / free tier):
 * - The doc ID is a SHA-256 hash of the email, so the raw address never
 *   appears in the document ID and the collection stays private (no client reads).
 * - `setDoc` on a fresh ID is a create (allowed by rules). On an existing ID it
 *   becomes an update, which the rules deny -> we surface that as a duplicate.
 * - A separate public `stats/counter` doc holds the sign-up count for the site.
 */
export async function preregisterEmail(rawEmail: string): Promise<PreregisterResult> {
  const db = getFirebaseDb();
  if (!db) {
    return { status: "error", message: "Firebase ist noch nicht konfiguriert." };
  }

  const email = rawEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return { status: "error", message: "Bitte gib eine gültige E-Mail-Adresse ein." };
  }

  try {
    const id = await hashEmail(email);
    await setDoc(doc(db, PREREG, id), {
      email,
      createdAt: serverTimestamp(),
      source: "website",
      beta: true,
    });

    // Best-effort public counter (do not fail the sign-up if this errors).
    try {
      await setDoc(doc(db, COUNTER, "count"), { count: increment(1) }, { merge: true });
    } catch (e) {
      console.warn("counter increment failed", e);
    }
    return { status: "ok" };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? "";
    if (code === "permission-denied" || code === "already-exists") {
      return { status: "duplicate" };
    }
    console.error("preregisterEmail failed", err);
    return {
      status: "error",
      message: "Anmeldung fehlgeschlagen. Bitte versuche es gleich erneut.",
    };
  }
}

/** Cheap public read of the aggregated sign-up counter. */
export async function fetchPreregCount(): Promise<number | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, COUNTER, "count"));
    if (!snap.exists()) return 0;
    const n = snap.data().count;
    return typeof n === "number" ? n : 0;
  } catch (err) {
    console.error("fetchPreregCount failed", err);
    return null;
  }
}