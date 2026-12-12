
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

const serviceAccount = require(
  "../secrets/firebase-service-account.json"
);

initializeApp({
  credential: cert(serviceAccount),
  projectId: serviceAccount.project_id,
});

const auth = getAuth();

async function main() {
  const uid = "ApbFlwgEPBd50wfybelp0yJoBEh2";

  await auth.updateUser(uid, {
    emailVerified: true,
  });

  const user = await auth.getUser(uid);

  console.log("Email:", user.email);
  console.log("Email verified:", user.emailVerified);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
