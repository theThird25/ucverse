const fs = require("node:fs");
const path = require("node:path");

const {
  initializeApp,
  cert,
  deleteApp,
} = require("firebase-admin/app");

const {
  getAuth,
} = require("firebase-admin/auth");

const {
  getFirestore,
  Timestamp,
} = require("firebase-admin/firestore");

const PROJECT_ID = "ucverse-53220";

const MODE = process.argv[2] || "seed";

const PASSWORD = process.env.UCVERSE_DEMO_PASSWORD;

const ROOT = path.resolve(__dirname, "..");

const credentialsPath = path.join(
  ROOT,
  "secrets",
  "firebase-service-account.json"
);

const DEMO_TAG = "ucverse-demo-v1";

const categories = [
  {
    id: "demo-apparel",
    name: "Demo Apparel",
    description: "UC clothing and campus wear.",
  },
  {
    id: "demo-accessories",
    name: "Demo Accessories",
    description: "UC everyday merchandise.",
  },
  {
    id: "demo-drinkware",
    name: "Demo Drinkware",
    description: "UC bottles and tumblers.",
  },
];

const products = [
  {
    id: "demo-varsity",
    name: "UC Varsity Jacket",
    category: "demo-apparel",
    price: 1200,
    image: "uc-varsity-jacket.png",
    sizes: ["S", "M", "L", "XL"],
    quantity: 5,
    featured: true,
    active: true,
  },
  {
    id: "demo-hoodie",
    name: "UC Hoodie",
    category: "demo-apparel",
    price: 800,
    image: "uc-hoodie.png",
    sizes: ["S", "M", "L", "XL"],
    quantity: 5,
    featured: true,
    active: true,
  },
  {
    id: "demo-tshirt",
    name: "UC T-Shirt",
    category: "demo-apparel",
    price: 280,
    image: "uc-tshirt.png",
    sizes: ["S", "M", "L", "XL"],
    quantity: 10,
    featured: true,
    active: true,
  },
  {
    id: "demo-halfzip",
    name: "UC Half-Zip Jacket",
    category: "demo-apparel",
    price: 950,
    image: "uc-halfzip-jacket.png",
    sizes: ["S", "M", "L", "XL"],
    quantity: 5,
    featured: true,
    active: true,
  },
  {
    id: "demo-cap",
    name: "UC Cap",
    category: "demo-accessories",
    price: 250,
    image: "uc-cap.png",
    sizes: ["One Size"],
    quantity: 20,
    featured: false,
    active: true,
  },
  {
    id: "demo-sling",
    name: "UC Sling Bag",
    category: "demo-accessories",
    price: 350,
    image: "uc-sling-bag.png",
    sizes: ["One Size"],
    quantity: 15,
    featured: false,
    active: true,
  },
  {
    id: "demo-tumbler",
    name: "UC Tumbler",
    category: "demo-drinkware",
    price: 450,
    image: "uc-tumbler.png",
    sizes: ["One Size"],
    quantity: 20,
    featured: false,
    active: true,
  },
  {
    id: "demo-lanyard",
    name: "UC Lanyard",
    category: "demo-accessories",
    price: 100,
    image: "uc-lanyard.png",
    sizes: ["One Size"],
    quantity: 30,
    featured: false,
    active: true,
  },
  {
    id: "demo-tote",
    name: "UC Tote Bag",
    category: "demo-accessories",
    price: 250,
    image: "uc-tote-bag.png",
    sizes: ["One Size"],
    quantity: 0,
    featured: false,
    active: true,
  },
  {
    id: "demo-polo",
    name: "UC Polo Shirt",
    category: "demo-apparel",
    price: 450,
    image: "uc-polo-shirt.png",
    sizes: ["S", "M", "L", "XL"],
    quantity: 5,
    featured: false,
    active: false,
  },
];

const accounts = [
  {
    uid: "ucverse-demo-admin",
    email: "admin@ucverse.example",
    firstName: "Demo",
    lastName: "Administrator",
    admin: true,
  },
  {
    uid: "ucverse-demo-verified",
    email: "verified@ucverse.example",
    firstName: "Verified",
    lastName: "Student",
    status: "VERIFIED",
    studentNumber: "202600001",
    admin: false,
  },
  {
    uid: "ucverse-demo-pending",
    email: "pending@ucverse.example",
    firstName: "Pending",
    lastName: "Student",
    status: "PENDING",
    studentNumber: "202600002",
    admin: false,
  },
  {
    uid: "ucverse-demo-customer",
    email: "customer@ucverse.example",
    firstName: "Regular",
    lastName: "Customer",
    status: "NOT_REQUESTED",
    studentNumber: "",
    admin: false,
  },
];

if (!["seed", "reset"].includes(MODE)) {
  throw new Error(
    "Use: node seed-demo.cjs seed or reset"
  );
}

if (
  MODE === "seed" &&
  (!PASSWORD || PASSWORD.length < 12)
) {
  throw new Error(
    "Set UCVERSE_DEMO_PASSWORD to a password of at least 12 characters."
  );
}

if (!fs.existsSync(credentialsPath)) {
  throw new Error(
    "Firebase service account file not found."
  );
}

const credentials = JSON.parse(
  fs.readFileSync(credentialsPath, "utf8")
);

if (credentials.project_id !== PROJECT_ID) {
  throw new Error(
    "Incorrect Firebase project. Operation cancelled."
  );
}

const app = initializeApp({
  credential: cert(credentials),
  projectId: PROJECT_ID,
});

const auth = getAuth(app);

const db = getFirestore(app);

function now() {
  return Timestamp.now();
}

function getImage(product) {
  const imagePath = path.join(
    ROOT,
    "web",
    "public",
    "images",
    "products",
    product.image
  );

  if (fs.existsSync(imagePath)) {
    return `/images/products/${product.image}`;
  }

  console.warn(
    `Missing image: ${product.image}`
  );

  return "/images/products/demo-placeholder.svg";
}

async function createIfMissing(
  collection,
  id,
  data
) {
  const reference = db
    .collection(collection)
    .doc(id);

  return db.runTransaction(
    async (transaction) => {
      const existing =
        await transaction.get(reference);

      if (existing.exists) {
        if (
          existing.get("demoSeed") !== DEMO_TAG
        ) {
          throw new Error(
            `Non-demo record already exists: ${collection}/${id}`
          );
        }

        return false;
      }

      transaction.create(reference, {
        ...data,
        demoSeed: DEMO_TAG,
      });

      return true;
    }
  );
}

async function seedCategories() {
  console.log("\nCreating categories...");

  for (const category of categories) {
    const created = await createIfMissing(
      "categories",
      category.id,
      {
        name: category.name,
        nameLower: category.name.toLowerCase(),
        description: category.description,
        isActive: true,
        createdAt: now(),
        updatedAt: now(),
      }
    );

    console.log(
      `${created ? "Created" : "Skipped"}: ${category.name}`
    );
  }
}

async function seedProducts() {
  console.log("\nCreating products...");

  for (const product of products) {
    const stockBySize = {};

    for (const size of product.sizes) {
      stockBySize[size] = product.quantity;
    }

    const stock = Object.values(
      stockBySize
    ).reduce(
      (total, quantity) =>
        total + quantity,
      0
    );

    const image = getImage(product);

    const created = await createIfMissing(
      "products",
      product.id,
      {
        name: product.name,

        description:
          `Official-style ${product.name} for the UCverse academic demonstration.`,

        category: product.category,

        priceCentavos:
          Math.round(product.price * 100),

        image,

        images: [image],

        sizes: product.sizes,

        stockBySize,

        stock,

        lowStockThreshold: 5,

        isActive: product.active,

        isFeatured:
          product.active &&
          product.featured,

        hasOrders: false,

        createdAt: now(),

        updatedAt: now(),
      }
    );

    console.log(
      `${created ? "Created" : "Skipped"}: ${product.name}`
    );
  }
}

async function seedAuthAccount(account) {
  let user;

  try {
    user = await auth.getUser(account.uid);
  } catch (error) {
    if (
      error.code !== "auth/user-not-found"
    ) {
      throw error;
    }
  }

  if (user) {
    if (
      user.email !== account.email ||
      user.customClaims?.demoSeed !== DEMO_TAG
    ) {
      throw new Error(
        `Account collision: ${account.uid}`
      );
    }

    console.log(
      `Skipped existing account: ${account.email}`
    );

    return;
  }

  user = await auth.createUser({
    uid: account.uid,

    email: account.email,

    password: PASSWORD,

    displayName:
      `${account.firstName} ${account.lastName}`,

    emailVerified: true,

    disabled: false,
  });

  const claims = {
    demoSeed: DEMO_TAG,
  };

  if (account.admin) {
    claims.admin = true;
  }

  await auth.setCustomUserClaims(
    user.uid,
    claims
  );

  console.log(
    `Created account: ${account.email}`
  );
}

async function seedCustomerProfile(account) {
  if (account.admin) {
    return;
  }

  const verified =
    account.status === "VERIFIED";

  const hasVerification =
    account.status === "VERIFIED" ||
    account.status === "PENDING";

  const requestId = hasVerification
    ? `${account.uid}-verification`
    : null;

  const name =
    `${account.firstName} ${account.lastName}`;

  const createdAt = now();

  await createIfMissing(
    "customers",
    account.uid,
    {
      email: account.email,

      firstName: account.firstName,

      middleName: "",

      lastName: account.lastName,

      name,

      username: account.uid,

      contactNumber: "09170000000",

      dateOfBirth: "2003-01-01",

      gender: "PREFER_NOT_TO_SAY",

      genderDescription: "",

      customerType: verified
        ? "UC_STUDENT"
        : "NON_UC",

      verificationStatus:
        account.status,

      verificationRequestId:
        requestId,

      studentNumber:
        account.studentNumber,

      emailVerified: true,

      orderCount: 0,

      location: {
        country: "Philippines",
        regionName: "Central Visayas",
        provinceName: "Cebu",
        cityName: "Cebu City",
        barangayName: "",
        streetAddress: "",
        zipCode: "6000",
      },

      createdAt,

      updatedAt: createdAt,
    }
  );

  if (hasVerification) {
    await createIfMissing(
      "verificationRequests",
      requestId,
      {
        customerId: account.uid,

        customerName: name,
        contactNumber: "09170000000",

        email: account.email,

        studentNumber:
          account.studentNumber,

        programme: "",

        campus: "",

        status: account.status,

        remarks: verified
          ? "Synthetic demonstration verification."
          : "",

        submittedAt: createdAt,

        reviewedAt: verified
          ? createdAt
          : null,

        reviewedBy: verified
          ? "ucverse-demo-admin"
          : null,
      }
    );
  }
}

async function seedAccounts() {
  console.log("\nCreating demo accounts...");

  for (const account of accounts) {
    await seedAuthAccount(account);

    await seedCustomerProfile(account);
  }
}

async function seed() {
  console.log(
    `\nSeeding Firebase project: ${PROJECT_ID}`
  );

  await seedCategories();

  await seedProducts();

  await seedAccounts();

  console.log("\nDemo seed finished.");

  console.log(
    "Existing demo records were not overwritten."
  );

  console.log("\nDemo login emails:");

  for (const account of accounts) {
    console.log(`- ${account.email}`);
  }
}

async function deleteDemoDocument(
  collection,
  id
) {
  const reference = db
    .collection(collection)
    .doc(id);

  const document =
    await reference.get();

  if (!document.exists) {
    return;
  }

  if (
    document.get("demoSeed") !== DEMO_TAG
  ) {
    throw new Error(
      `Refusing to delete non-demo record: ${collection}/${id}`
    );
  }

  await reference.delete();

  console.log(
    `Deleted: ${collection}/${id}`
  );
}

async function checkResetSafety() {
  const productIds = new Set(
    products.map((product) => product.id)
  );

  const accountIds = new Set(
    accounts.map((account) => account.uid)
  );

  const categoryIds = new Set(
    categories.map((category) => category.id)
  );

  const orderSnapshot =
    await db.collection("orders").get();

  for (const order of orderSnapshot.docs) {
    const data = order.data();

    const items = Array.isArray(data.items)
      ? data.items
      : [];

    if (
      accountIds.has(data.customerId) ||
      items.some(
        (item) =>
          productIds.has(item.productId)
      )
    ) {
      throw new Error(
        "Reset blocked: demo records have order history. Existing orders will not be deleted."
      );
    }
  }

  const productSnapshot =
    await db.collection("products").get();

  for (const product of productSnapshot.docs) {
    const data = product.data();

    if (
      productIds.has(product.id) &&
      data.hasOrders === true
    ) {
      throw new Error(
        `Reset blocked: ${product.id} has order history.`
      );
    }

    if (
      categoryIds.has(data.category) &&
      !productIds.has(product.id)
    ) {
      throw new Error(
        "Reset blocked: a non-demo product uses a demo category."
      );
    }
  }
}

async function reset() {
  if (
    process.argv[3] !== "--confirm"
  ) {
    throw new Error(
      "Reset requires --confirm."
    );
  }

  await checkResetSafety();

  console.log(
    "\nRemoving unused demo records..."
  );

  for (const account of accounts) {
    if (!account.admin) {
      await deleteDemoDocument(
        "verificationRequests",
        `${account.uid}-verification`
      );

      await deleteDemoDocument(
        "customers",
        account.uid
      );
    }

    try {
      const user =
        await auth.getUser(account.uid);

      if (
        user.email !== account.email ||
        user.customClaims?.demoSeed !== DEMO_TAG
      ) {
        throw new Error(
          `Refusing to delete non-demo account: ${account.uid}`
        );
      }

      await auth.deleteUser(
        account.uid
      );

      console.log(
        `Deleted account: ${account.email}`
      );
    } catch (error) {
      if (
        error.code !== "auth/user-not-found"
      ) {
        throw error;
      }
    }
  }

  for (const product of products) {
    await deleteDemoDocument(
      "products",
      product.id
    );
  }

  for (const category of categories) {
    await deleteDemoDocument(
      "categories",
      category.id
    );
  }

  console.log("\nDemo reset finished.");
}

async function main() {
  try {
    if (MODE === "reset") {
      await reset();
    } else {
      await seed();
    }
  } catch (error) {
    console.error(
      "\nOperation failed:",
      error.message
    );

    process.exitCode = 1;
  } finally {
    await deleteApp(app);
  }
}

main();