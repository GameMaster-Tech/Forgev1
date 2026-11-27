import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./config";

const googleProvider = new GoogleAuthProvider();

/**
 * Build a per-call provider so we can attach `login_hint` for the
 * multi-account switcher without mutating the shared singleton.
 * Google's OAuth honours `login_hint` — when the hinted email is
 * already in the browser's Google session cookies, the chooser
 * skips the picker and lands the user directly. When it isn't,
 * Google asks for the password.
 */
function googleProviderFor(loginHint?: string): GoogleAuthProvider {
  if (!loginHint) return googleProvider;
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ login_hint: loginHint });
  return p;
}

function errorCode(err: unknown): string {
  return (err as { code?: string } | null)?.code ?? "";
}

/**
 * Best-effort profile upsert.
 *
 * Signing in must not depend on this write: a Firestore rules bump, a
 * transient network error, or a brand-new user missing a doc used to
 * reject an otherwise successful Google sign-in and surface as
 * "Google sign-in failed". Failure is logged, never thrown.
 */
async function ensureUserDoc(user: User): Promise<void> {
  try {
    await setDoc(
      doc(db, "users", user.uid),
      {
        name: user.displayName || "",
        email: user.email || "",
        plan: "free",
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  } catch (err) {
    console.warn("[auth] could not persist user profile", errorCode(err) || err);
  }
}

/** True when the user simply closed / dismissed the Google popup. */
export function isPopupDismissal(err: unknown): boolean {
  const code = errorCode(err);
  return (
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request" ||
    code === "auth/user-cancelled"
  );
}

/**
 * Popups are unusable in in-app browsers (Instagram, Slack, some
 * embedded webviews) and whenever the user has blocked them. In those
 * cases we fall back to a full-page redirect, which always works.
 */
function shouldFallBackToRedirect(err: unknown): boolean {
  const code = errorCode(err);
  return (
    code === "auth/popup-blocked" ||
    code === "auth/operation-not-supported-in-this-environment" ||
    code === "auth/web-storage-unsupported"
  );
}

/** Human-readable, actionable copy for a failed Google sign-in. */
export function googleAuthErrorMessage(err: unknown): string {
  switch (errorCode(err)) {
    case "auth/unauthorized-domain":
      return "Google sign-in isn't authorised for this domain yet. Add it in Firebase → Authentication → Settings → Authorized domains.";
    case "auth/operation-not-allowed":
      return "Google sign-in isn't enabled for this Firebase project.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google window. Allow popups for this site and try again.";
    case "auth/account-exists-with-different-credential":
      return "An account with this email already exists. Log in with your email and password instead.";
    case "auth/network-request-failed":
      return "Network error while contacting Google. Check your connection and try again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a minute and try again.";
    case "auth/invalid-api-key":
    case "auth/configuration-not-found":
      return "Firebase isn't configured for this deployment. Check the NEXT_PUBLIC_FIREBASE_* variables.";
    default: {
      const code = errorCode(err);
      return code
        ? `Google sign-in failed (${code}). Please try again.`
        : "Google sign-in failed. Please try again.";
    }
  }
}

/**
 * Human-readable copy for email/password failures.
 *
 * Firebase puts the machine-readable reason in `err.code`, never in the
 * message, so classifying on the message alone sent every unmapped
 * failure (provider disabled, network, bad key) to a bare "Something
 * went wrong". Unknown codes are echoed so the cause is visible.
 */
export function authErrorMessage(err: unknown, unknownFallback: string): string {
  const code = errorCode(err);
  switch (code) {
    case "auth/invalid-credential":
    case "auth/invalid-login-credentials":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password is incorrect.";
    case "auth/invalid-email":
      return "That email address isn't valid.";
    case "auth/missing-password":
    case "auth/missing-email":
      return "Enter both your email and password.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/too-many-requests":
      return "Too many attempts. Wait a minute and try again.";
    case "auth/network-request-failed":
      return "Can't reach the sign-in service. Check your connection and try again.";
    case "auth/operation-not-allowed":
      return "Email and password sign-in isn't enabled for this project. Turn it on in Firebase → Authentication → Sign-in method.";
    case "auth/unauthorized-domain":
      return "Sign-in isn't authorised for this domain. Add it in Firebase → Authentication → Settings → Authorized domains.";
    case "auth/invalid-api-key":
    case "auth/api-key-not-valid":
    case "auth/configuration-not-found":
      return "Firebase isn't configured for this deployment. Check the NEXT_PUBLIC_FIREBASE_* variables.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Log in instead.";
    case "auth/weak-password":
      return "Choose a stronger password (at least 6 characters).";
    case "auth/internal-error":
      return "The sign-in service had a problem. Try again in a moment.";
    default:
      return code ? `${unknownFallback} (${code}).` : `${unknownFallback}.`;
  }
}

export async function signUp(email: string, password: string, name: string, discipline: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: name });
  try {
    await setDoc(doc(db, "users", credential.user.uid), {
      name,
      email,
      discipline,
      plan: "free",
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn("[auth] could not create user profile", errorCode(err) || err);
  }
  return credential.user;
}

export async function signIn(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

/**
 * Sign in with Google.
 *
 * Returns the signed-in user, or `null` when the popup was blocked and
 * we started a full-page redirect instead (the browser is navigating to
 * Google, so callers must stop and not route anywhere).
 */
export async function signInWithGoogle(loginHint?: string): Promise<User | null> {
  try {
    const credential = await signInWithPopup(auth, googleProviderFor(loginHint));
    await ensureUserDoc(credential.user);
    return credential.user;
  } catch (err) {
    if (shouldFallBackToRedirect(err)) {
      await signInWithRedirect(auth, googleProviderFor(loginHint));
      return null;
    }
    throw err;
  }
}

/**
 * Finish a sign-in that came back from the redirect fallback. Called
 * once on app boot; resolves to null when there was no pending redirect.
 */
export async function completeGoogleRedirect(): Promise<User | null> {
  try {
    const credential = await getRedirectResult(auth);
    if (!credential?.user) return null;
    await ensureUserDoc(credential.user);
    return credential.user;
  } catch (err) {
    console.warn("[auth] redirect sign-in failed", errorCode(err) || err);
    return null;
  }
}

export async function signOut() {
  await firebaseSignOut(auth);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email);
}

export type { User };
