// This script only creates missing synthetic records in the loopback emulators.
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

let step = "configuration";
async function prepare() {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const password = process.env.UCVERSE_DEMO_PASSWORD;
  if (!/^demo-[a-z0-9-]{1,25}$/.test(projectId || "") ||
      process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8085" ||
      process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099" ||
      !password || password.length < 12) throw Error();
  step = "hub";
  const hub = await fetch("http://127.0.0.1:4400/emulators", {
    redirect: "error", signal: AbortSignal.timeout(3000),
  }).then(r => r.json());
  if (hub.auth?.port !== 9099 || hub.firestore?.port !== 8085) throw Error();
  step = "initialization";
  const app = initializeApp({ projectId });
  const db = getFirestore(app);
  const auth = getAuth(app);
  const createdAt = Timestamp.now();
  const create = async (path, data) => {
    const ref = db.doc(path);
    if (!(await ref.get()).exists) await ref.create({ ...data, createdAt, updatedAt: createdAt });
  };
  step = "Firestore";
  await db.doc("categories/demo").get();
  for (const role of ["buyer", "admin"]) {
    step = "Auth " + role;
    const uid = "demo-" + role;
    const email = role + "@example.test";
    const displayName = "Demo " + role;
    try {
      const existing = await auth.getUser(uid);
      if (existing.email !== email || !existing.emailVerified ||
          Boolean(existing.customClaims?.admin) !== (role === "admin")) throw Error();
    } catch (e) {
      if (e.code !== "auth/user-not-found") throw e;
      await auth.createUser({ uid, email, displayName, password, emailVerified: true });
      if (role === "admin") await auth.setCustomUserClaims(uid, { admin: true });
    }
    if (role === "buyer") await create("customers/" + uid, {
      uid, email, firstName: "Demo", lastName: "Buyer", fullName: displayName,
      customerType: "NON_UC", verificationStatus: "PENDING", contactNumber: "09000000000",
      isActive: true, totalOrders: 0, totalSpentCentavos: 0,
    });
  }
  step = "catalog";
  await create("categories/demo", { name: "Demo", isActive: true, description: "Local test items" });
  await create("products/demo-shirt", {
    name: "Demo shirt", category: "demo", isActive: true, description: "Local test item",
    image: "", sizes: ["M"], stockBySize: { M: 20 }, stock: 20, priceCentavos: 35000,
  });
  await db.terminate();
  console.log("Demo accounts and product ready. Existing records were preserved.");
}

prepare().catch((err) => {
  console.error(step, String(err.code || err.name).slice(0,60));
  console.error("Demo setup failed. Verify both emulators, demo project, existing identities and password length.");
  process.exitCode = 1;
});
