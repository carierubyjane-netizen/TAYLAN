
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


// ======================================
// FIREBASE CONFIGURATION
// ======================================

const firebaseConfig = {
  apiKey: "AIzaSyCxYgyvC6XZRqAMeMmHuKmNYppiAhiWBDw",
  authDomain: "tylan-c7472.firebaseapp.com",
  projectId: "tylan-c7472",
  storageBucket: "tylan-c7472.firebasestorage.app",
  messagingSenderId: "560233920151",
  appId: "1:560233920151:web:b19df6cc872e7b1bb29bd2",
  measurementId: "G-PCNV9J428L"
};


// ======================================
// REDIRECT DESTINATION
// CHANGE THIS TO YOUR ACTUAL LANDING PAGE
// ======================================

const REDIRECT_URL =
  "https://YOUR-TAYLAN-LANDING-PAGE.vercel.app/";


// ======================================
// INITIALIZE FIREBASE
// ======================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});


// ======================================
// ELEMENTS
// ======================================

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");

const formHeading = document.getElementById("formHeading");
const formDescription = document.getElementById("formDescription");

const nameField = document.getElementById("nameField");
const nameInput = document.getElementById("name");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");

const message = document.getElementById("message");

const formOptions = document.getElementById("formOptions");
const rememberMe = document.getElementById("rememberMe");

const togglePassword = document.getElementById("togglePassword");
const forgotPassword = document.getElementById("forgotPassword");

let isSignup = true;
let isProcessing = false;


// ======================================
// MESSAGE SYSTEM
// ======================================

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}


// ======================================
// LOADING STATE
// ======================================

function setLoading(loading, text = "") {
  isProcessing = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = text || "PLEASE WAIT...";
    googleBtn.textContent = "PLEASE WAIT...";
  } else {
    updateButtonText();
    googleBtn.innerHTML = `
      <img
        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        alt="">
      CONTINUE WITH GOOGLE
    `;
  }
}


// ======================================
// UPDATE FORM MODE
// ======================================

function updateButtonText() {
  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";
}

function switchMode(signup) {
  if (isProcessing) return;

  isSignup = signup;

  clearMessage();

  signupTab.classList.toggle("active", isSignup);
  loginTab.classList.toggle("active", !isSignup);

  nameField.style.display = isSignup ? "block" : "none";
  nameInput.required = isSignup;

  formOptions.style.display = isSignup ? "none" : "flex";

  if (isSignup) {
    formHeading.innerHTML = "Create your<br>account.";
    formDescription.textContent =
      "Begin your journey into timeless elegance. Join TAYLAN and discover the art of adornment.";

    passwordInput.autocomplete = "new-password";
  } else {
    formHeading.innerHTML = "Welcome<br>back.";
    formDescription.textContent =
      "Your journey with TAYLAN continues. Sign in to access your account.";

    passwordInput.autocomplete = "current-password";
  }

  updateButtonText();
}

signupTab.addEventListener("click", () => switchMode(true));
loginTab.addEventListener("click", () => switchMode(false));


// ======================================
// PASSWORD VISIBILITY
// ======================================

togglePassword.addEventListener("click", () => {
  const visible = passwordInput.type === "text";

  passwordInput.type = visible ? "password" : "text";
  togglePassword.textContent = visible ? "SHOW" : "HIDE";
});


// ======================================
// REDIRECT AFTER SUCCESS
// ======================================

function redirectAfterSuccess() {
  showMessage("Authentication successful. Welcome to TAYLAN!", "success");

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 900);
}


// ======================================
// ERROR HANDLING
// ======================================

function getErrorMessage(error) {
  switch (error.code) {

    case "auth/email-already-in-use":
      return "This email is already registered. Please sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/invalid-credential":
    case "auth/wrong-password":
      return "Incorrect email or password.";

    case "auth/user-disabled":
      return "This account has been disabled.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Allow popups and try again.";

    case "auth/cancelled-popup-request":
      return "A sign-in request is already in progress.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase.";

    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase.";

    default:
      console.error("Firebase error:", error);
      return "Something went wrong. Please try again.";
  }
}


// ======================================
// EMAIL AND PASSWORD AUTHENTICATION
// ======================================

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isProcessing) return;

  clearMessage();

  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const fullName = nameInput.value.trim();

  if (!email || !password) {
    showMessage("Please complete all required fields.");
    return;
  }

  if (isSignup && !fullName) {
    showMessage("Please enter your full name.");
    return;
  }

  if (password.length < 6) {
    showMessage("Password must contain at least 6 characters.");
    return;
  }

  setLoading(true, isSignup ? "CREATING ACCOUNT..." : "SIGNING IN...");

  try {

    // Choose persistence before authentication.
    await setPersistence(
      auth,
      rememberMe.checked || isSignup
        ? browserLocalPersistence
        : browserSessionPersistence
    );

    if (isSignup) {

      // CREATE ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE USER NAME
      await updateProfile(userCredential.user, {
        displayName: fullName
      });

      redirectAfterSuccess();

    } else {

      // LOGIN
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      redirectAfterSuccess();

    }

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(false);
  }
});


// ======================================
// GOOGLE SIGN-IN
// ======================================

googleBtn.addEventListener("click", async () => {

  if (isProcessing) return;

  clearMessage();

  setLoading(true, "CONNECTING TO GOOGLE...");

  try {

    await setPersistence(auth, browserLocalPersistence);

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    // Google authentication succeeded.
    // Redirect only after Firebase confirms success.
    if (result.user) {
      redirectAfterSuccess();
    }

  } catch (error) {
    showMessage(getErrorMessage(error));
    setLoading(false);
  }

});


// ======================================
// FORGOT PASSWORD
// ======================================

forgotPassword.addEventListener("click", async () => {

  if (isProcessing) return;

  clearMessage();

  const email = emailInput.value.trim();

  if (!email) {
    showMessage("Enter your email address first.");
    emailInput.focus();
    return;
  }

  try {

    await sendPasswordResetEmail(auth, email);

    showMessage(
      "Password reset instructions have been sent if this email is registered.",
      "success"
    );

  } catch (error) {
    showMessage(getErrorMessage(error));
  }

});


// ======================================
// INITIAL FORM STATE
// ======================================

switchMode(true);
