// This script only creates missing synthetic records in the loopback emulators.
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");

const { readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const shirtImage = "/images/products/uc-tshirt.png";

function verifyAsset(image) {
  const folder = join(__dirname, "../web/public/images/products");
  const name = image.split("/").at(-1);
  if (!readdirSync(folder).includes(name) ||
      readFileSync(join(folder, name)).subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw Error("Missing demo PNG: " + name);
  }
}

let step = "configuration";
async function prepare() {
  const repair = process.argv[2] === "--repair-shirt-image";
  if (process.argv.length !== (repair ? 3 : 2)) throw Error();
  verifyAsset(shirtImage);
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const password = process.env.UCVERSE_DEMO_PASSWORD;
  if (!/^demo-[a-z0-9-]{1,25}$/.test(projectId || "") ||
      process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8085" ||
      process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099" ||
      (!repair && (!password || password.length < 12))) throw Error();
  step = "hub";
  const hub = await fetch("http://127.0.0.1:4400/emulators", {
    redirect: "error", signal: AbortSignal.timeout(3000),
  }).then(r => r.json());
  if (hub.auth?.port !== 9099 || hub.firestore?.port !== 8085) throw Error();
  step = "initialization";
  const app = initializeApp({ projectId });
  const db = getFirestore(app);
  if (repair) {
    step = "demo shirt repair";
    const ref = db.doc("products/demo-shirt");
    const result = await db.runTransaction(async tx => {
      const product = await tx.get(ref);
      if (!product.exists || product.get("name") !== "Demo shirt" ||
          product.get("category") !== "demo" || product.get("priceCentavos") !== 35000) throw Error();
      if (product.get("image") === shirtImage) return "Image already correct.";
      if (String(product.get("image") ?? "").trim()) throw Error("Existing custom image preserved");
      tx.update(ref, { image: shirtImage });
      return "Updated only products/demo-shirt.image.";
    });
    await db.terminate();
    console.log(result);
    return;
  }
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
    image: shirtImage, sizes: ["M"], stockBySize: { M: 20 }, stock: 20, priceCentavos: 35000,
  });
  const apparel = { S: 3, M: 6, L: 2, XL: 0 };
  const standard = { Standard: 8 };
  const items = [
    ["hoodie", "UC Hoodie", "apparel", 95000, "hoodie", apparel],
    ["varsity", "UC Varsity Jacket", "apparel", 150000, "varsity-jacket", apparel],
    ["halfzip", "UC Half-Zip Jacket", "apparel", 115000, "halfzip-jacket", apparel],
    ["shirt-pair", "UC Shirt Twin Pack", "apparel", 65000, "tshirt", apparel],
    ["cap", "UC Cap", "accessories", 25000, "cap", standard],
    ["cap-pair", "UC Cap Twin Pack", "accessories", 45000, "cap", { Standard: 0 }],
    ["tumbler", "UC Tumbler", "drinkware", 40000, "tumbler", standard],
    ["tumbler-pair", "UC Tumbler Twin Pack", "drinkware", 75000, "tumbler", { Standard: 1 }],
    ["tumbler-set", "UC Tumbler Set of Four", "drinkware", 140000, "tumbler", standard],
  ];
  for (const category of ["apparel", "accessories", "drinkware"]) {
    await create("categories/demo-" + category, {
      name: "Demo " + category, isActive: true, description: "Local test items",
    });
  }
  for (const [id, name, category, priceCentavos, asset, stockBySize] of items) {
    const image = "/images/products/uc-" + asset + ".png";
    verifyAsset(image);
    await create("products/demo-" + id, {
      name, category: "demo-" + category, priceCentavos, image, images: [image],
      description: name + " for local acceptance testing.", isActive: true,
      isFeatured: ["hoodie", "varsity", "cap", "tumbler"].includes(id),
      sizes: Object.keys(stockBySize), stockBySize,
      stock: Object.values(stockBySize).reduce((sum, count) => sum + count, 0),
    });
  }
  await db.terminate();
  console.log("Demo accounts and catalog ready. Existing records were preserved.");
}

prepare().catch((err) => {
  console.error(step, String(err.code || err.name).slice(0,60));
  console.error("Demo setup failed. Verify both emulators, demo project, existing identities and password length.");
  process.exitCode = 1;
});
