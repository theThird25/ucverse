
const API =
  process.env.UCVERSE_API_URL ||
  "http://localhost:8080/api/v1";

const TOKEN = process.env.UCVERSE_ADMIN_TOKEN;

if (!TOKEN) {
  console.error("Missing UCVERSE_ADMIN_TOKEN.");
  process.exit(1);
}

async function request(method, path, body) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(
      `${method} ${path}: ${response.status} ${text}`
    );
  }

  return text ? JSON.parse(text) : null;
}

const categories = [
  {
    id: "apparel",
    name: "Apparel",
    description: "University clothing and campus wear.",
  },
  {
    id: "accessories",
    name: "Accessories",
    description: "Everyday campus accessories.",
  },
  {
    id: "drinkware",
    name: "Drinkware",
    description: "Reusable university drinkware.",
  },
];

const apparelSizes = ["S", "M", "L", "XL"];
const standardSize = ["One Size"];

const products = [
  {
    name: "UC Varsity Jacket",
    description:
      "Navy blue and white University of Cebu varsity jacket.",
    category: "apparel",
    priceCentavos: 120000,
    filename: "uc-varsity-jacket.png",
    sizes: apparelSizes,
    quantities: [5, 5, 5, 5],
    isFeatured: true,
  },
  {
    name: "UC Arctic White Hoodie",
    description:
      "Arctic white hoodie featuring University of Cebu branding.",
    category: "apparel",
    priceCentavos: 80000,
    filename: "uc-hoodie.png",
    sizes: apparelSizes,
    quantities: [5, 5, 5, 5],
    isFeatured: true,
  },
  {
    name: "UC Ivory White T-Shirt",
    description:
      "Ivory white University of Cebu campus T-shirt.",
    category: "apparel",
    priceCentavos: 28000,
    filename: "uc-tshirt.png",
    sizes: apparelSizes,
    quantities: [5, 10, 10, 5],
    isFeatured: true,
  },
  {
    name: "UC Embroidered Cap",
    description:
      "Navy blue cap with embroidered UC branding.",
    category: "accessories",
    priceCentavos: 25000,
    filename: "uc-cap.png",
    sizes: standardSize,
    quantities: [20],
    isFeatured: false,
  },
  {
    name: "UC Webmaster Half-Zip",
    description:
      "Black half-zip jacket featuring UC Webmaster branding.",
    category: "apparel",
    priceCentavos: 95000,
    filename: "uc-halfzip-jacket.png",
    sizes: apparelSizes,
    quantities: [5, 5, 5, 5],
    isFeatured: true,
  },
  {
    name: "UCverse Tumbler",
    description:
      "Reusable navy blue and white UCverse travel tumbler.",
    category: "drinkware",
    priceCentavos: 45000,
    filename: "uc-tumbler.png",
    sizes: standardSize,
    quantities: [20],
    isFeatured: false,
  },
  {
    name: "UCverse Sling Bag",
    description:
      "Compact UCverse crossbody bag for everyday essentials.",
    category: "accessories",
    priceCentavos: 35000,
    filename: "demo-placeholder.svg",
    sizes: standardSize,
    quantities: [20],
    isFeatured: false,
  },
];

async function seed() {
  console.log("Starting UCverse catalog setup...");

  const existingCategories = await request(
    "GET",
    "/admin/categories"
  );

  for (const category of categories) {
    const existing = existingCategories.find(
      (item) => item.id === category.id
    );

    if (existing) {
      if (!existing.isActive) {
        throw new Error(
          `Category ${category.id} is inactive.`
        );
      }

      console.log(`Category exists: ${category.name}`);
      continue;
    }

    await request(
      "PUT",
      `/admin/categories/${category.id}`,
      {
        name: category.name,
        description: category.description,
      }
    );

    console.log(`Created category: ${category.name}`);
  }

  const existingProducts = await request(
    "GET",
    "/admin/products"
  );

  for (const product of products) {
    const existing = existingProducts.find(
      (item) =>
        item.name.trim().toLowerCase() ===
        product.name.toLowerCase()
    );

    if (existing) {
      console.log(
        `Skipping existing product: ${product.name}`
      );
      continue;
    }

    const image =
      `/images/products/${product.filename}`;

    const created = await request(
      "POST",
      "/admin/products",
      {
        name: product.name,
        description: product.description,
        category: product.category,
        priceCentavos: product.priceCentavos,
        image,
        images: [image],
        sizes: product.sizes,
        isActive: true,
        isFeatured: product.isFeatured,
      }
    );

    console.log(`Created product: ${created.name}`);

    for (let i = 0; i < product.sizes.length; i++) {
      await request(
        "POST",
        "/admin/inventory/adjustments",
        {
          productId: created.id,
          size: product.sizes[i],
          operation: "STOCK_IN",
          quantity: product.quantities[i],
          reason: "Initial merchandise catalog stock",
        }
      );

      console.log(
        `Stock added: ${product.sizes[i]} ` +
        `(${product.quantities[i]})`
      );
    }
  }

  console.log("UCverse catalog setup completed.");
}

seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
