
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const fs = require("node:fs");
const path = require("node:path");

const uid = process.argv[2];
const action = process.argv[3];

if (!uid || !["grant", "revoke"].includes(action)) {
  console.error(
    "Usage: node set-admin.cjs <firebase-uid> <grant|revoke>"
  );

  process.exit(1);
}

const credentialsPath = path.resolve(
  __dirname,
  "../secrets/firebase-service-account.json"
);

async function main() {
  if (!fs.existsSync(credentialsPath)) {
    throw new Error(
      "Firebase service account file was not found."
    );
  }

  const rawCredentials = fs.readFileSync(
    credentialsPath,
    "utf8"
  ).trim();

  if (!rawCredentials) {
    throw new Error(
      "Firebase service account file is empty."
    );
  }

  const serviceAccount = JSON.parse(rawCredentials);

  if (
    !serviceAccount.project_id ||
    !serviceAccount.client_email ||
    !serviceAccount.private_key
  ) {
    throw new Error(
      "Invalid Firebase service account credentials."
    );
  }

  // Initialize Firebase Admin SDK
  const app = initializeApp({
    credential: cert(serviceAccount),
    projectId: serviceAccount.project_id,
  });

  const auth = getAuth(app);

  // Retrieve the Firebase user
  const user = await auth.getUser(uid);

  if (action === "grant") {
    if (!user.emailVerified) {
      throw new Error(
        "Verify the administrator's email before granting access."
      );
    }

    if (user.disabled) {
      throw new Error(
        "Cannot grant access to a disabled account."
      );
    }
  }

  // Preserve existing custom claims
  const claims = {
    ...(user.customClaims || {}),
  };

  if (action === "grant") {
    claims.admin = true;
  } else {
    delete claims.admin;
  }

  // Update administrator permissions
  await auth.setCustomUserClaims(uid, claims);

  // Invalidate existing sessions
  await auth.revokeRefreshTokens(uid);

  // Verify the updated claims
  const updatedUser = await auth.getUser(uid);

  console.log("--------------------------------");
  console.log("Role updated successfully.");
  console.log("--------------------------------");
  console.log("UID:", updatedUser.uid);
  console.log("Email:", updatedUser.email);
  console.log(
    "Role:",
    updatedUser.customClaims?.admin === true
      ? "ADMIN"
      : "CUSTOMER"
  );
  console.log(
    "Email verified:",
    updatedUser.emailVerified
  );
  console.log("--------------------------------");
  console.log("Please sign out and sign in again.");
}

main().catch((error) => {
  console.error(
    "Unable to update administrator role:",
    error.message
  );

  process.exitCode = 1;
});
