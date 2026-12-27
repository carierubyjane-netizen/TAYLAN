
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile,
    sendPasswordResetEmail,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// =====================================
// TAYLAN CONFIGURATION
// =====================================

const firebaseConfig = {
    apiKey: "AIzaSyCxYgyvC6XZRqAMeMmHuKmNYppiAhiWBDw",
    authDomain: "tylan-c7472.firebaseapp.com",
    projectId: "tylan-c7472",
    storageBucket: "tylan-c7472.firebasestorage.app",
    messagingSenderId: "560233920151",
    appId: "1:560233920151:web:b19df6cc872e7b1bb29bd2",
    measurementId: "G-PCNV9J428L"
};

// Redirect destination after successful authentication
const REDIRECT_URL =
    "https://sites.google.com/view/jian-carla-taylan/home";

// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
    prompt: "select_account"
});

// =====================================
// HTML ELEMENTS
// =====================================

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

// =====================================
// AUTHENTICATION MODE
// =====================================

let isSignup = true;
let isLoading = false;

function setMessage(text, type = "error") {
    if (!message) return;

    message.textContent = text;
    message.className = `message ${type}`;
    message.style.display = "block";
}

function clearMessage() {
    if (!message) return;

    message.textContent = "";
    message.style.display = "none";
}

function setLoading(loading, button = submitBtn) {
    isLoading = loading;

    if (submitBtn) submitBtn.disabled = loading;
    if (googleBtn) googleBtn.disabled = loading;

    if (button && loading) {
        button.dataset.originalText = button.textContent;
        button.textContent = "PLEASE WAIT...";
    } else if (button && button.dataset.originalText) {
        button.textContent = button.dataset.originalText;
    }
}

function redirectUser() {
    window.location.replace(REDIRECT_URL);
}

// =====================================
// ERROR MESSAGES
// =====================================

function getFriendlyError(error) {
    switch (error.code) {
        case "auth/email-already-in-use":
            return "This email is already registered. Please sign in.";

        case "auth/invalid-email":
            return "Please enter a valid email address.";

        case "auth/weak-password":
            return "Your password must contain at least 6 characters.";

        case "auth/user-not-found":
        case "auth/wrong-password":
        case "auth/invalid-credential":
            return "Incorrect email or password.";

        case "auth/popup-closed-by-user":
            return "Google sign-in was cancelled.";

        case "auth/popup-blocked":
            return "Your browser blocked the Google sign-in popup.";

        case "auth/network-request-failed":
            return "Network error. Please check your internet connection.";

        case "auth/too-many-requests":
            return "Too many attempts. Please try again later.";

        case "auth/unauthorized-domain":
            return "This website domain is not authorized in Firebase.";

        case "auth/operation-not-allowed":
            return "This sign-in method is not enabled in Firebase.";

        default:
            return error.message || "Something went wrong. Please try again.";
    }
}

// =====================================
// SWITCH SIGNUP / LOGIN
// =====================================

function switchMode(signupMode) {
    if (isLoading) return;

    isSignup = signupMode;
    clearMessage();

    if (signupTab) signupTab.classList.toggle("active", isSignup);
    if (loginTab) loginTab.classList.toggle("active", !isSignup);

    if (nameField) {
        nameField.style.display = isSignup ? "block" : "none";
    }

    if (nameInput) {
        nameInput.required = isSignup;
    }

    if (formOptions) {
        formOptions.style.display = isSignup ? "none" : "flex";
    }

    if (formHeading) {
        formHeading.textContent = isSignup
            ? "Create Your Account"
            : "Welcome Back";
    }

    if (formDescription) {
        formDescription.textContent = isSignup
            ? "Join TAYLAN and discover timeless elegance."
            : "Sign in to continue your TAYLAN experience.";
    }

    if (submitBtn) {
        submitBtn.textContent = isSignup
            ? "CREATE ACCOUNT"
            : "SIGN IN";
    }
}

signupTab?.addEventListener("click", () => switchMode(true));
loginTab?.addEventListener("click", () => switchMode(false));

// =====================================
// EMAIL SIGNUP AND LOGIN
// =====================================

authForm?.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (isLoading) return;

    clearMessage();

    const name = nameInput?.value.trim() || "";
    const email = emailInput?.value.trim() || "";
    const password = passwordInput?.value || "";

    if (!email || !password) {
        setMessage("Please complete all required fields.");
        return;
    }

    if (isSignup && !name) {
        setMessage("Please enter your full name.");
        return;
    }

    if (password.length < 6) {
        setMessage("Password must contain at least 6 characters.");
        return;
    }

    setLoading(true);

    try {
        if (isSignup) {
            await setPersistence(auth, browserLocalPersistence);

            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            await updateProfile(userCredential.user, {
                displayName: name
            });

            setMessage(
                "Your TAYLAN account has been created successfully!",
                "success"
            );

        } else {
            const persistence = rememberMe?.checked
                ? browserLocalPersistence
                : browserSessionPersistence;

            await setPersistence(auth, persistence);

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            setMessage(
                "Login successful! Welcome back.",
                "success"
            );
        }

        setTimeout(redirectUser, 1000);

    } catch (error) {
        console.error("Authentication error:", error);
        setMessage(getFriendlyError(error));

        setLoading(false);
    }
});

// =====================================
// GOOGLE SIGN-IN
// =====================================

googleBtn?.addEventListener("click", async () => {
    if (isLoading) return;

    clearMessage();
    setLoading(true, googleBtn);

    try {
        await setPersistence(auth, browserLocalPersistence);

        await signInWithPopup(auth, googleProvider);

        setMessage(
            "Google sign-in successful! Welcome to TAYLAN.",
            "success"
        );

        setTimeout(redirectUser, 1000);

    } catch (error) {
        console.error("Google sign-in error:", error);
        setMessage(getFriendlyError(error));

        setLoading(false, googleBtn);
    }
});

// =====================================
// SHOW / HIDE PASSWORD
// =====================================

togglePassword?.addEventListener("click", () => {
    if (!passwordInput) return;

    const isPassword = passwordInput.type === "password";

    passwordInput.type = isPassword ? "text" : "password";

    togglePassword.textContent = isPassword ? "HIDE" : "SHOW";
});

// =====================================
// FORGOT PASSWORD
// =====================================

forgotPassword?.addEventListener("click", async (event) => {
    event.preventDefault();

    if (isLoading) return;

    clearMessage();

    const email = emailInput?.value.trim() || "";

    if (!email) {
        setMessage("Enter your email address first.");
        emailInput?.focus();
        return;
    }

    setLoading(true);

    try {
        await sendPasswordResetEmail(auth, email);

        setMessage(
            "Password reset instructions have been sent to your email.",
            "success"
        );

    } catch (error) {
        console.error("Password reset error:", error);
        setMessage(getFriendlyError(error));

    } finally {
        setLoading(false);
    }
});

// =====================================
// INITIAL PAGE STATE
// =====================================

switchMode(true);
