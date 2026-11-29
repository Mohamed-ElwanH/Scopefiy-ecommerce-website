/**
 * DEV seed for the ecommerce database.
 *
 * Run from the server folder:   node seed.js        (localhost only)
 * Remote database:              node seed.js --force-remote   (no logins printed)
 *
 * Replaces the contents of: users, categories, subcategories, products,
 * carts, orders, testimonials. Categories/subcategories/carts have no
 * timestamps in their schemas, so no createdAt is written for them.
 *
 * Catalog data is shared with seed.prod.js via seed.data.js.
 *
 * Seeded logins (passwords are bcrypt-hashed at seed time, printed below
 * only when the target database is local):
 *   admin    / Admin@123   (admin)
 *   mohamed  / User@123    (user, 2 addresses, cart with a price-changed item)
 *   sara     / User@123    (user, 1 address, normal cart)
 *   omar     / User@123    (user, 2 addresses, none default)
 *   laila    / User@123    (user, BLOCKED - login is refused)
 *   karim    / User@123    (user, no addresses - checkout asks to add one)
 */
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { castIds, pid, categories, subcategories, products } = require("./seed.data");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ecommerce";
const FORCE_REMOTE = process.argv.includes("--force-remote");
const IS_LOCAL = /^mongodb(\+srv)?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(MONGO_URI);

//safety: never wipe a remote database unless --force-remote is passed
if (!IS_LOCAL && !FORCE_REMOTE) {
  console.error("Refusing to seed a non-local database (" + MONGO_URI + ").");
  console.error("Pass --force-remote if you really mean to wipe it.");
  process.exit(1);
}

// addresses carry explicit _id subdocuments (the app edits/deletes them by id)
const addresses = {
  mohamedHome: "650d000000000000000000d1",
  mohamedWork: "650d000000000000000000d2",
  saraHome: "650d000000000000000000d3",
  omarFlat: "650d000000000000000000d4",
  omarOffice: "650d000000000000000000d5",
  lailaHome: "650d000000000000000000d6",
};

const U = {
  admin: "650c000000000000000000a1",
  mohamed: "650c000000000000000000a2",
  sara: "650c000000000000000000a3",
  omar: "650c000000000000000000a4",
  laila: "650c000000000000000000a5",
  karim: "650c000000000000000000a6",
};

async function buildUsers() {
  const adminHash = await bcrypt.hash("Admin@123", 12);
  const userHash = await bcrypt.hash("User@123", 12);
  return [
    {
      _id: U.admin,
      name: "admin",
      email: "admin@scopefiy.com",
      role: "admin",
      password: adminHash,
      gender: "male",
      addresses: [],
      isBlocked: false,
      createdAt: new Date("2026-05-01T10:00:00Z"),
      updatedAt: new Date("2026-05-01T10:00:00Z"),
    },
    {
      _id: U.mohamed,
      name: "mohamed",
      email: "mohamed@example.com",
      role: "user",
      password: userHash,
      gender: "male",
      addresses: [
        { _id: addresses.mohamedHome, title: "Home", street: "12 El Nasr St", city: "Cairo", area: "Nasr City", building: "7", floor: "3", apartment: "12", notes: "Ring the bell twice", isDefault: true },
        { _id: addresses.mohamedWork, title: "Work", street: "5 Smart Village", city: "Giza", area: "Sheikh Zayed", building: "B2", floor: "1", apartment: "", notes: "Reception desk", isDefault: false },
      ],
      isBlocked: false,
      createdAt: new Date("2026-05-02T12:00:00Z"),
      updatedAt: new Date("2026-06-01T09:00:00Z"),
    },
    {
      _id: U.sara,
      name: "sara",
      email: "sara@example.com",
      role: "user",
      password: userHash,
      gender: "female",
      addresses: [
        { _id: addresses.saraHome, title: "Home", street: "8 El Geish Rd", city: "Alexandria", area: "Sidi Gaber", building: "3", floor: "2", apartment: "8", notes: "", isDefault: true },
      ],
      isBlocked: false,
      createdAt: new Date("2026-05-10T14:30:00Z"),
      updatedAt: new Date("2026-05-10T14:30:00Z"),
    },
    {
      _id: U.omar,
      name: "omar",
      role: "user",
      password: userHash,
      gender: "male",
      addresses: [
        { _id: addresses.omarFlat, title: "Flat", street: "22 Tayaran St", city: "Cairo", area: "Heliopolis", building: "10", floor: "5", apartment: "3", notes: "", isDefault: false },
        { _id: addresses.omarOffice, title: "Office", street: "1 90th St", city: "Cairo", area: "New Cairo", building: "C12", floor: "G", apartment: "", notes: "Deliver before 5pm", isDefault: false },
      ],
      isBlocked: false,
      createdAt: new Date("2026-05-15T16:00:00Z"),
      updatedAt: new Date("2026-05-15T16:00:00Z"),
    },
    {
      _id: U.laila,
      name: "laila",
      email: "laila@example.com",
      role: "user",
      password: userHash,
      gender: "female",
      addresses: [
        { _id: addresses.lailaHome, title: "Home", street: "4 El Haram St", city: "Giza", area: "Dokki", building: "18", floor: "1", apartment: "4", notes: "", isDefault: true },
      ],
      isBlocked: true, // blocked by admin - login refused, cannot order
      createdAt: new Date("2026-06-01T11:00:00Z"),
      updatedAt: new Date("2026-08-10T08:00:00Z"),
    },
    {
      _id: U.karim,
      name: "karim",
      role: "user",
      password: userHash,
      gender: "male",
      addresses: [], // no addresses yet - checkout asks him to add one
      isBlocked: false,
      createdAt: new Date("2026-07-01T09:30:00Z"),
      updatedAt: new Date("2026-07-01T09:30:00Z"),
    },
  ];
}

const carts = [
  {
    _id: "650e000000000000000000c1",
    user: U.mohamed,
    items: [
      // price matches the current product price - normal item
      { product: pid("03"), quantity: 1, price: 36900, isPriceChanged: false },
      // price 15900 vs current 16900 - shows up in the "price changed" section
      { product: pid("06"), quantity: 2, price: 15900, isPriceChanged: true },
    ],
  },
  {
    _id: "650e000000000000000000c2",
    user: U.sara,
    items: [
      { product: pid("25"), quantity: 3, price: 1450, isPriceChanged: false },
    ],
  },
];

const addr = (a) => ({
  title: a.title,
  street: a.street,
  city: a.city,
  area: a.area,
  building: a.building,
  floor: a.floor,
  apartment: a.apartment,
  notes: a.notes,
});

const orders = [
  { _id: "650f00000000000000000001", user: U.mohamed, products: [{ productId: pid("26"), quantity: 2, priceAtOrderTime: 210 }, { productId: pid("18"), quantity: 1, priceAtOrderTime: 640 }], totalPrice: 1060, address: addr({ title: "Home", street: "12 El Nasr St", city: "Cairo", area: "Nasr City", building: "7", floor: "3", apartment: "12", notes: "Ring the bell twice" }), status: "received", createdAt: new Date("2026-06-15T13:00:00Z"), updatedAt: new Date("2026-06-18T13:00:00Z") },
  { _id: "650f00000000000000000002", user: U.sara, products: [{ productId: pid("16"), quantity: 1, priceAtOrderTime: 2350 }], totalPrice: 2350, address: addr({ title: "Home", street: "8 El Geish Rd", city: "Alexandria", area: "Sidi Gaber", building: "3", floor: "2", apartment: "8", notes: "" }), status: "received", createdAt: new Date("2026-06-28T10:20:00Z"), updatedAt: new Date("2026-07-01T10:20:00Z") },
  { _id: "650f00000000000000000003", user: U.omar, products: [{ productId: pid("01"), quantity: 1, priceAtOrderTime: 54900 }], totalPrice: 54900, address: addr({ title: "Office", street: "1 90th St", city: "Cairo", area: "New Cairo", building: "C12", floor: "G", apartment: "", notes: "Deliver before 5pm" }), status: "shipped", createdAt: new Date("2026-07-05T15:45:00Z"), updatedAt: new Date("2026-07-07T09:00:00Z") },
  { _id: "650f00000000000000000004", user: U.sara, products: [{ productId: pid("09"), quantity: 3, priceAtOrderTime: 780 }, { productId: pid("11"), quantity: 1, priceAtOrderTime: 2100 }], totalPrice: 4440, address: addr({ title: "Home", street: "8 El Geish Rd", city: "Alexandria", area: "Sidi Gaber", building: "3", floor: "2", apartment: "8", notes: "" }), status: "in progress", createdAt: new Date("2026-07-19T11:10:00Z"), updatedAt: new Date("2026-07-19T11:10:00Z") },
  { _id: "650f00000000000000000005", user: U.mohamed, products: [{ productId: pid("13"), quantity: 1, priceAtOrderTime: 5900 }], totalPrice: 5900, address: addr({ title: "Home", street: "12 El Nasr St", city: "Cairo", area: "Nasr City", building: "7", floor: "3", apartment: "12", notes: "Ring the bell twice" }), status: "canceled by user", createdAt: new Date("2026-07-26T18:00:00Z"), updatedAt: new Date("2026-07-27T08:00:00Z") },
  { _id: "650f00000000000000000006", user: U.omar, products: [{ productId: pid("05"), quantity: 1, priceAtOrderTime: 13400 }, { productId: pid("25"), quantity: 1, priceAtOrderTime: 1450 }], totalPrice: 14850, address: addr({ title: "Flat", street: "22 Tayaran St", city: "Cairo", area: "Heliopolis", building: "10", floor: "5", apartment: "3", notes: "" }), status: "received", createdAt: new Date("2026-08-02T12:40:00Z"), updatedAt: new Date("2026-08-05T12:40:00Z") },
  { _id: "650f00000000000000000007", user: U.sara, products: [{ productId: pid("21"), quantity: 2, priceAtOrderTime: 340 }, { productId: pid("22"), quantity: 1, priceAtOrderTime: 520 }], totalPrice: 1200, address: addr({ title: "Home", street: "8 El Geish Rd", city: "Alexandria", area: "Sidi Gaber", building: "3", floor: "2", apartment: "8", notes: "" }), status: "pending", createdAt: new Date("2026-08-09T09:05:00Z"), updatedAt: new Date("2026-08-09T09:05:00Z") },
  { _id: "650f00000000000000000008", user: U.laila, products: [{ productId: pid("24"), quantity: 1, priceAtOrderTime: 6400 }, { productId: pid("23"), quantity: 1, priceAtOrderTime: 1850 }], totalPrice: 8250, address: addr({ title: "Home", street: "4 El Haram St", city: "Giza", area: "Dokki", building: "18", floor: "1", apartment: "4", notes: "" }), status: "received", createdAt: new Date("2026-08-16T17:30:00Z"), updatedAt: new Date("2026-08-19T17:30:00Z") },
  { _id: "650f00000000000000000009", user: U.mohamed, products: [{ productId: pid("03"), quantity: 1, priceAtOrderTime: 36900 }, { productId: pid("06"), quantity: 1, priceAtOrderTime: 16900 }], totalPrice: 53800, address: addr({ title: "Work", street: "5 Smart Village", city: "Giza", area: "Sheikh Zayed", building: "B2", floor: "1", apartment: "", notes: "Reception desk" }), status: "shipped", createdAt: new Date("2026-08-23T14:15:00Z"), updatedAt: new Date("2026-08-25T10:00:00Z") },
  { _id: "650f0000000000000000000a", user: U.karim, products: [{ productId: pid("16"), quantity: 1, priceAtOrderTime: 2350 }], totalPrice: 2350, address: addr({ title: "Old Apartment", street: "9 Corniche El Nil", city: "Cairo", area: "Maadi", building: "2", floor: "6", apartment: "21", notes: "" }), status: "canceled by admin", createdAt: new Date("2026-08-30T16:00:00Z"), updatedAt: new Date("2026-08-31T09:00:00Z") },
  { _id: "650f0000000000000000000b", user: U.omar, products: [{ productId: pid("02"), quantity: 1, priceAtOrderTime: 32900 }], totalPrice: 32900, address: addr({ title: "Flat", street: "22 Tayaran St", city: "Cairo", area: "Heliopolis", building: "10", floor: "5", apartment: "3", notes: "" }), status: "refunded", createdAt: new Date("2026-09-05T13:25:00Z"), updatedAt: new Date("2026-09-07T11:00:00Z") },
  { _id: "650f0000000000000000000c", user: U.sara, products: [{ productId: pid("23"), quantity: 2, priceAtOrderTime: 1850 }, { productId: pid("21"), quantity: 1, priceAtOrderTime: 340 }], totalPrice: 4040, address: addr({ title: "Home", street: "8 El Geish Rd", city: "Alexandria", area: "Sidi Gaber", building: "3", floor: "2", apartment: "8", notes: "" }), status: "in progress", createdAt: new Date("2026-09-09T10:50:00Z"), updatedAt: new Date("2026-09-09T10:50:00Z") },
];

const testimonials = [
  { _id: "6510000000000000000000a1", name: "mohamed", message: "Ordered the MacBook Pro and it arrived in two days, exactly as described. The price change confirmation step saved me from paying the old listed price by mistake.", isApproved: true, createdAt: new Date("2026-07-02T10:00:00Z"), updatedAt: new Date("2026-07-02T10:00:00Z") },
  { _id: "6510000000000000000000a2", name: "sara", message: "The kitchen essentials are the best value I found online and packaging kept everything spotless.", isApproved: true, createdAt: new Date("2026-07-20T09:30:00Z"), updatedAt: new Date("2026-07-22T09:30:00Z") },
  { _id: "6510000000000000000000a3", name: "omar", message: "Being able to save two addresses and pick one at checkout is such a time saver.", isApproved: true, createdAt: new Date("2026-08-03T12:00:00Z"), updatedAt: new Date("2026-08-04T12:00:00Z") },
  { _id: "6510000000000000000000a4", name: "laila", message: "The perfume selection is small but carefully picked. CK One is now a staple for me.", isApproved: true, createdAt: new Date("2026-08-11T15:00:00Z"), updatedAt: new Date("2026-08-12T15:00:00Z") },
  { _id: "6510000000000000000000a5", name: "hazem", message: "Guest cart carried over to my account the moment I logged in. Seamless.", isApproved: true, createdAt: new Date("2026-08-18T08:45:00Z"), updatedAt: new Date("2026-08-18T08:45:00Z") },
  { _id: "6510000000000000000000a6", name: "nadia", message: "Cancelled an order by mistake and support had it restored within the hour. Great experience overall.", isApproved: true, createdAt: new Date("2026-08-24T19:10:00Z"), updatedAt: new Date("2026-08-25T19:10:00Z") },
  { _id: "6510000000000000000000a7", name: "tamer", message: "The carbon steel wok quality exceeded the price point. It seasons beautifully after a few meals.", isApproved: true, createdAt: new Date("2026-09-01T11:20:00Z"), updatedAt: new Date("2026-09-01T11:20:00Z") },
  { _id: "6510000000000000000000a8", name: "anonymous", message: "Waiting for approval - the checkout flow was straightforward and the totals matched my cart to the piastre.", isApproved: false, createdAt: new Date("2026-09-08T14:00:00Z"), updatedAt: new Date("2026-09-08T14:00:00Z") },
  { _id: "6510000000000000000000a9", name: "first-timer", message: "My first online order ever and it went through without a hitch. The order status updates were clear at every step.", isApproved: false, createdAt: new Date("2026-09-09T16:30:00Z"), updatedAt: new Date("2026-09-09T16:30:00Z") },
  { _id: "6510000000000000000000aa", name: "spammer", message: "Buy cheap watches now at my totally legit website!!!", isApproved: false, createdAt: new Date("2026-09-09T20:00:00Z"), updatedAt: new Date("2026-09-09T20:00:00Z") },
];

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
async function main() {
  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;
  console.log(`Connected to ${MONGO_URI}`);

  const collections = ["users", "categories", "subcategories", "products", "carts", "orders", "testimonials"];
  for (const name of collections) {
    await db.dropCollection(name).catch(() => {}); // ignore "does not exist"
  }

  const users = await buildUsers();

  await db.collection("users").insertMany(users.map(castIds));
  await db.collection("categories").insertMany(categories.map(castIds));
  await db.collection("subcategories").insertMany(subcategories.map(castIds));
  await db.collection("products").insertMany(products.map(castIds));
  await db.collection("carts").insertMany(carts.map(castIds));
  await db.collection("orders").insertMany(orders.map(castIds));
  await db.collection("testimonials").insertMany(testimonials.map(castIds));

  console.log("Seeded:");
  for (const name of collections) {
    const count = await db.collection(name).countDocuments();
    console.log(`  ${name.padEnd(14)} ${count}`);
  }
  //dev logins only make sense on a local database
  if (IS_LOCAL) {
    console.log("\nLogins (username / password):");
    console.log("  admin   / Admin@123  (admin)");
    console.log("  mohamed / User@123   (cart has a price-changed item)");
    console.log("  sara    / User@123");
    console.log("  omar    / User@123   (no default address)");
    console.log("  laila   / User@123   (blocked - login refused)");
    console.log("  karim   / User@123   (no addresses yet)");
  }
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
