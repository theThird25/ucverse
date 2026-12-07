import { FirebaseError } from "firebase/app";

export function getAuthErrorMessage(
  error: unknown
): string {
  if (!(error instanceof FirebaseError)) {
    return "Something went wrong. Please try again.";
  }

  switch (error.code) {
    case "auth/invalid-email":
      return "Enter a valid email address.";

    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect email address or password.";

    case "auth/email-already-in-use":
      return "An account with this email may already exist. Try signing in or resetting your password.";

    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return "Your password does not meet the security requirements.";

    case "auth/too-many-requests":
      return "Too many attempts. Please try again later.";

    case "auth/network-request-failed":
      return "Check your internet connection and try again.";

    case "auth/user-disabled":
      return "This account has been disabled.";

    case "auth/operation-not-allowed":
      return "Email and password authentication is unavailable.";

    default:
      return "Authentication failed. Please try again.";
  }
}