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
    case "auth/invalid-login-credentials":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Incorrect email address or password.";

    case "auth/missing-email":
      return "Please enter your email address.";

    case "auth/missing-password":
      return "Please enter your password.";

    case "auth/email-already-in-use":
      return (
        "An account with this email may already exist. " +
        "Try signing in or resetting your password."
      );

    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements":
      return (
        "Your password does not meet the security requirements."
      );

    case "auth/too-many-requests":
      return (
        "Too many attempts. Please wait before trying again."
      );

    case "auth/network-request-failed":
      return (
        "Unable to connect to the authentication service. " +
        "Check your internet connection and try again."
      );

    case "auth/user-disabled":
      return "This account has been disabled.";

    case "auth/operation-not-allowed":
      return (
        "Email and password authentication is currently unavailable."
      );

    case "auth/invalid-api-key":
    case "auth/app-not-authorized":
    case "auth/unauthorized-domain":
    case "auth/configuration-not-found":
      return (
        "The authentication service is not configured correctly. " +
        "Please contact the administrator."
      );

    case "auth/user-token-expired":
    case "auth/invalid-user-token":
    case "auth/user-signed-out":
      return (
        "Your session has expired. Please sign in again."
      );

    case "auth/requires-recent-login":
      return (
        "For your security, please sign in again " +
        "before completing this action."
      );

    case "auth/expired-action-code":
      return (
        "This link has expired. Please request a new link."
      );

    case "auth/invalid-action-code":
      return (
        "This link is invalid or has already been used."
      );

    case "auth/web-storage-unsupported":
      return (
        "Your browser does not support the required session storage. " +
        "Please check your browser settings."
      );

    case "auth/internal-error":
      return (
        "The authentication service encountered an error. " +
        "Please try again later."
      );

    default:
      return "Authentication failed. Please try again.";
  }
}