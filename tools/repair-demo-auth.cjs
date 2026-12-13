const fs = require("node:fs");
const path = require("node:path");

const {
  initializeApp,
  cert,
} = require("firebase-admin/app");

const {
  getAuth,
} = require("firebase-admin/auth");

const PROJECT_ID = "ucverse-53220";

const password = process.env.UCVERSE_DEMO_PASSWORD;

if (!password || password.length < 12) {
  console.error(
    "UCVERSE_DEMO_PASSWORD must contain at least 12 characters."
  );

  process.exit(1);
}

const credentialsPath = path.resolve(
  __dirname,
  "../secrets/firebase-service-account.json"
);

if (!fs.existsSync(credentialsPath)) {
  console.error(
    "Firebase service account file was not found."
  );

  process.exit(1);
}

const credentials = JSON.parse(
  fs.readFileSync(credentialsPath, "utf8")
);

if (credentials.project_id !== PROJECT_ID) {
  console.error(
    "Incorrect Firebase project. Operation cancelled."
  );

  process.exit(1);
}

initializeApp({
  credential: cert(credentials),
  projectId: PROJECT_ID,
});

const auth = getAuth();

const accounts = [
  {
    uid: "ucverse-demo-admin",
    email: "admin@ucverse.example",
    displayName: "UCverse Administrator",
    admin: true,
  },
  {
    uid: "ucverse-demo-customer",
    email: "customer@ucverse.example",
    displayName: "Non-UC Customer",
    admin: false,
  },
  {
    uid: "ucverse-demo-verified",
    email: "verified@ucverse.example",
    displayName: "Verified UC Student",
    admin: false,
  },
  {
    uid: "ucverse-demo-pending",
    email: "pending@ucverse.example",
    displayName: "Pending UC Student",
    admin: false,
  },
];

async function findAccount(email) {
  try {
    return await auth.getUserByEmail(email);
  } catch (error) {
    if (error.code === "auth/user-not-found") {
      return null;
    }

    throw error;
  }
}

async function repairAccount(account) {
  const existingUser = await findAccount(
    account.email
  );

  if (existingUser) {
    if (existingUser.uid !== account.uid) {
      throw new Error(
        `Unexpected account UID for ${account.email}.`
      );
    }

    await auth.updateUser(account.uid, {
      password,
      displayName: account.displayName,
      emailVerified: true,
      disabled: false,
    });

    console.log(
      `Updated: ${account.email}`
    );
  } else {
    await auth.createUser({
      uid: account.uid,
      email: account.email,
      password,
      displayName: account.displayName,
      emailVerified: true,
      disabled: false,
    });

    console.log(
      `Created: ${account.email}`
    );
  }

  const user = await auth.getUser(account.uid);

  const claims = {
    ...(user.customClaims || {}),
  };

  if (account.admin) {
    claims.admin = true;
  } else {
    delete claims.admin;
  }

  await auth.setCustomUserClaims(
    account.uid,
    claims
  );

  await auth.revokeRefreshTokens(
    account.uid
  );

  const repairedUser = await auth.getUser(
    account.uid
  );

  console.log(
    `Email: ${repairedUser.email}`
  );

  console.log(
    `UID: ${repairedUser.uid}`
  );

  console.log(
    `Email verified: ${repairedUser.emailVerified}`
  );

  console.log(
    `Disabled: ${repairedUser.disabled}`
  );

  console.log(
    `Administrator: ${
      repairedUser.customClaims?.admin === true
    }`
  );

  console.log("--------------------------------");
}

async function main() {
  console.log("================================");
  console.log("UCverse Demo Authentication");
  console.log("================================");

  for (const account of accounts) {
    await repairAccount(account);
  }

  console.log(
    "All demonstration accounts repaired successfully."
  );
}

main().catch((error) => {
  console.error(
    "Authentication repair failed:"
  );

  console.error(error.code || "");
  console.error(error.message);

  process.exitCode = 1;
});