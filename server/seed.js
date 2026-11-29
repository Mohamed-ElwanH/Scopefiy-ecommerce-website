/**
 * Bulk seed data for the ecommerce database.
 *
 * Run from the server folder:   node seed.js
 *
 * Replaces the contents of: users, categories, subcategories, products,
 * carts, orders, testimonials. Categories/subcategories/carts have no
 * timestamps in their schemas, so no createdAt is written for them.
 *
 * All product images are absolute CDN URLs (cdn.dummyjson.com, verified
 * with HTTP 200) - no local files are needed in server/uploads.
 *
 * Seeded logins (passwords are bcrypt-hashed at seed time):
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

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/ecommerce";

// ---------------------------------------------------------------------------
// ObjectIds (fixed so relationships stay stable between re-seeds)
// ---------------------------------------------------------------------------
// Cast fixed id strings to real ObjectIds: the native driver would otherwise
// store them as plain strings and User.findById(token.id) would never match.
const isHex24 = (s) => typeof s === "string" && /^[0-9a-f]{24}$/.test(s);
function castIds(value) {
  if (value instanceof mongoose.Types.ObjectId || value instanceof Date) return value;
  if (isHex24(value)) return new mongoose.Types.ObjectId(value);
  if (Array.isArray(value)) return value.map(castIds);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = castIds(v);
    return out;
  }
  return value;
}

const C = {
  electronics: "650a000000000000000000a1",
  fashion: "650a000000000000000000a2",
  home: "650a000000000000000000a3",
  sports: "650a000000000000000000a4",
  beauty: "650a000000000000000000a6",
  seasonal: "650a000000000000000000a7", // isActive: false (hidden from store)
  movies: "650a000000000000000000a8", // isDeleted: true
};

const S = {
  laptops: "650a000000000000000000b1",
  smartphones: "650a000000000000000000b2",
  audio: "650a000000000000000000b3",
  smartHome: "650a000000000000000000c1", // isActive: false (hidden subcategory)
  mens: "650a000000000000000000b5",
  womens: "650a000000000000000000b6",
  shoes: "650a000000000000000000b7",
  hats: "650a000000000000000000c2", // isDeleted: true
  kitchen: "650a000000000000000000b8",
  furniture: "650a000000000000000000b9",
  racket: "650a000000000000000000ba",
  team: "650a000000000000000000bb",
  makeup: "650a000000000000000000be",
  perfumes: "650a000000000000000000bf",
};

const U = {
  admin: "650c000000000000000000a1",
  mohamed: "650c000000000000000000a2",
  sara: "650c000000000000000000a3",
  omar: "650c000000000000000000a4",
  laila: "650c000000000000000000a5",
  karim: "650c000000000000000000a6",
};

const pid = (n) => `650b000000000000000000${n}`;

// verified image URLs (HTTP 200, checked before being embedded here)
const CDN = "https://cdn.dummyjson.com/product-images";
const IMG = {
  macbook: [`${CDN}/laptops/apple-macbook-pro-14-inch-space-grey/1.webp`, `${CDN}/laptops/apple-macbook-pro-14-inch-space-grey/2.webp`, `${CDN}/laptops/apple-macbook-pro-14-inch-space-grey/3.webp`],
  dellXps: [`${CDN}/laptops/new-dell-xps-13-9300-laptop/1.webp`, `${CDN}/laptops/new-dell-xps-13-9300-laptop/2.webp`, `${CDN}/laptops/new-dell-xps-13-9300-laptop/3.webp`],
  iphone13: [`${CDN}/smartphones/iphone-13-pro/1.webp`, `${CDN}/smartphones/iphone-13-pro/2.webp`, `${CDN}/smartphones/iphone-13-pro/3.webp`],
  galaxyS10: [`${CDN}/smartphones/samsung-galaxy-s10/1.webp`, `${CDN}/smartphones/samsung-galaxy-s10/2.webp`, `${CDN}/smartphones/samsung-galaxy-s10/3.webp`],
  oppoF19: [`${CDN}/smartphones/oppo-f19-pro-plus/1.webp`, `${CDN}/smartphones/oppo-f19-pro-plus/2.webp`, `${CDN}/smartphones/oppo-f19-pro-plus/3.webp`],
  airpodsMax: [`${CDN}/mobile-accessories/apple-airpods-max-silver/1.webp`],
  beatsFlex: [`${CDN}/mobile-accessories/beats-flex-wireless-earphones/1.webp`],
  echoPlus: [`${CDN}/mobile-accessories/amazon-echo-plus/1.webp`, `${CDN}/mobile-accessories/amazon-echo-plus/2.webp`],
  checkShirt: [`${CDN}/mens-shirts/blue-&-black-check-shirt/1.webp`, `${CDN}/mens-shirts/blue-&-black-check-shirt/2.webp`, `${CDN}/mens-shirts/blue-&-black-check-shirt/3.webp`],
  plaidShirt: [`${CDN}/mens-shirts/man-plaid-shirt/1.webp`, `${CDN}/mens-shirts/man-plaid-shirt/2.webp`, `${CDN}/mens-shirts/man-plaid-shirt/3.webp`],
  corset: [`${CDN}/womens-dresses/corset-with-black-skirt/1.webp`, `${CDN}/womens-dresses/corset-with-black-skirt/2.webp`, `${CDN}/womens-dresses/corset-with-black-skirt/3.webp`],
  dressPea: [`${CDN}/womens-dresses/dress-pea/1.webp`, `${CDN}/womens-dresses/dress-pea/2.webp`, `${CDN}/womens-dresses/dress-pea/3.webp`],
  jordan1: [`${CDN}/mens-shoes/nike-air-jordan-1-red-and-black/1.webp`, `${CDN}/mens-shoes/nike-air-jordan-1-red-and-black/2.webp`, `${CDN}/mens-shoes/nike-air-jordan-1-red-and-black/3.webp`],
  ckHeels: [`${CDN}/womens-shoes/calvin-klein-heel-shoes/1.webp`, `${CDN}/womens-shoes/calvin-klein-heel-shoes/2.webp`, `${CDN}/womens-shoes/calvin-klein-heel-shoes/3.webp`],
  cap: [
    "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&q=80",
    "https://images.unsplash.com/photo-1521369909029-2afed882baee?w=800&q=80",
  ],
  blender: [`${CDN}/kitchen-accessories/boxed-blender/1.webp`, `${CDN}/kitchen-accessories/boxed-blender/2.webp`, `${CDN}/kitchen-accessories/boxed-blender/3.webp`],
  wok: [`${CDN}/kitchen-accessories/carbon-steel-wok/1.webp`],
  pan: [`${CDN}/kitchen-accessories/pan/1.webp`],
  colomboSofa: [`${CDN}/furniture/annibale-colombo-sofa/1.webp`, `${CDN}/furniture/annibale-colombo-sofa/2.webp`, `${CDN}/furniture/annibale-colombo-sofa/3.webp`],
  saarinenChair: [`${CDN}/furniture/knoll-saarinen-executive-conference-chair/1.webp`, `${CDN}/furniture/knoll-saarinen-executive-conference-chair/2.webp`, `${CDN}/furniture/knoll-saarinen-executive-conference-chair/3.webp`],
  mascara: [`${CDN}/beauty/essence-mascara-lash-princess/1.webp`],
  eyeshadow: [`${CDN}/beauty/eyeshadow-palette-with-mirror/1.webp`],
  ckOne: [`${CDN}/fragrances/calvin-klein-ck-one/1.webp`, `${CDN}/fragrances/calvin-klein-ck-one/2.webp`, `${CDN}/fragrances/calvin-klein-ck-one/3.webp`],
  diorJadore: [`${CDN}/fragrances/dior-j'adore/1.webp`, `${CDN}/fragrances/dior-j'adore/2.webp`, `${CDN}/fragrances/dior-j'adore/3.webp`],
  tennisRacket: [`${CDN}/sports-accessories/tennis-racket/1.webp`],
  shuttlecock: [`${CDN}/sports-accessories/feather-shuttlecock/1.webp`],
  football: [`${CDN}/sports-accessories/football/1.webp`],
  basketball: [`${CDN}/sports-accessories/basketball/1.webp`],
};

// ---------------------------------------------------------------------------
// Seed documents
// ---------------------------------------------------------------------------
const categories = [
  { _id: C.electronics, name: "Electronics", slug: "electronics", isActive: true, isDeleted: false },
  { _id: C.fashion, name: "Fashion", slug: "fashion", isActive: true, isDeleted: false },
  { _id: C.home, name: "Home & Kitchen", slug: "home-kitchen", isActive: true, isDeleted: false },
  { _id: C.sports, name: "Sports", slug: "sports", isActive: true, isDeleted: false },
  { _id: C.beauty, name: "Beauty", slug: "beauty", isActive: true, isDeleted: false },
  { _id: C.seasonal, name: "Seasonal", slug: "seasonal", isActive: false, isDeleted: false },
  { _id: C.movies, name: "Movies", slug: "movies", isActive: true, isDeleted: true },
];

const subcategories = [
  { _id: S.laptops, name: "Laptops", slug: "laptops", category: C.electronics, isActive: true, isDeleted: false },
  { _id: S.smartphones, name: "Smartphones", slug: "smartphones", category: C.electronics, isActive: true, isDeleted: false },
  { _id: S.audio, name: "Audio", slug: "audio", category: C.electronics, isActive: true, isDeleted: false },
  { _id: S.smartHome, name: "Smart Home", slug: "smart-home", category: C.electronics, isActive: false, isDeleted: false },
  { _id: S.mens, name: "Mens Clothing", slug: "mens-clothing", category: C.fashion, isActive: true, isDeleted: false },
  { _id: S.womens, name: "Womens Clothing", slug: "womens-clothing", category: C.fashion, isActive: true, isDeleted: false },
  { _id: S.shoes, name: "Shoes", slug: "shoes", category: C.fashion, isActive: true, isDeleted: false },
  { _id: S.hats, name: "Hats", slug: "hats", category: C.fashion, isActive: true, isDeleted: true },
  { _id: S.kitchen, name: "Kitchen Essentials", slug: "kitchen-essentials", category: C.home, isActive: true, isDeleted: false },
  { _id: S.furniture, name: "Furniture", slug: "furniture", category: C.home, isActive: true, isDeleted: false },
  { _id: S.makeup, name: "Makeup", slug: "makeup", category: C.beauty, isActive: true, isDeleted: false },
  { _id: S.perfumes, name: "Perfumes", slug: "perfumes", category: C.beauty, isActive: true, isDeleted: false },
  { _id: S.racket, name: "Racket Sports", slug: "racket-sports", category: C.sports, isActive: true, isDeleted: false },
  { _id: S.team, name: "Team Sports", slug: "team-sports", category: C.sports, isActive: true, isDeleted: false },
];

function product(n, name, desc, price, stock, category, subCategory, images, opts = {}) {
  return {
    _id: pid(n),
    name,
    desc,
    price,
    stock,
    images,
    category,
    subCategory,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    isActive: opts.isActive !== undefined ? opts.isActive : true,
    isDeleted: opts.isDeleted !== undefined ? opts.isDeleted : false,
    isTopSale: !!opts.top,
    isNewArrival: !!opts.new,
    createdAt: opts.date || new Date("2026-08-01"),
    updatedAt: new Date("2026-08-20"),
  };
}

const products = [
  // Electronics
  product("01", "Apple MacBook Pro 14 Inch Space Grey", "14-inch MacBook Pro with the M-series chip, 16GB unified memory and all-day battery. Professional-grade performance for creators.", 54900, 12, C.electronics, [S.laptops], IMG.macbook, { top: true }),
  product("02", "New DELL XPS 13 9300 Laptop", "InfinityEdge 13.4-inch display, 11th-gen Intel core and 512GB SSD. Discounted launch price - was 35,900, now 32,900.", 32900, 8, C.electronics, [S.laptops], IMG.dellXps, { new: true }),
  product("03", "iPhone 13 Pro", "6.1-inch Super Retina XDR display with ProMotion, A15 Bionic chip and a triple pro camera system.", 36900, 18, C.electronics, [S.smartphones], IMG.iphone13, { top: true }),
  product("04", "Samsung Galaxy S10", "Dynamic AMOLED flagship with an ultrasonic fingerprint sensor and wide-angle triple lens.", 21900, 3, C.electronics, [S.smartphones], IMG.galaxyS10),
  product("05", "Oppo F19 Pro Plus", "Slim 5G phone with 50W flash charging and AI-enhanced portrait video.", 13400, 24, C.electronics, [S.smartphones], IMG.oppoF19),
  product("06", "Apple AirPods Max Silver", "Over-ear headphones with active noise cancelling, spatial audio and 20 hours of listening.", 16900, 15, C.electronics, [S.audio], IMG.airpodsMax, { top: true }),
  product("07", "Beats Flex Wireless Earphones", "Magnetic earbuds with Apple W1 chip, up to 12 hours of listening per charge.", 1450, 0, C.electronics, [S.audio], IMG.beatsFlex),
  product("08", "Amazon Echo Plus", "Smart speaker with built-in Zigbee hub and premium sound, second generation.", 3100, 20, C.electronics, [S.smartHome], IMG.echoPlus, { isActive: false }),
  // Fashion
  product("09", "Blue & Black Check Shirt", "Regular-fit cotton check shirt with a button-down collar and chest pocket.", 780, 30, C.fashion, [S.mens], IMG.checkShirt),
  product("10", "Man Plaid Shirt", "Soft brushed plaid shirt that layers well over a tee or under a jacket.", 850, 26, C.fashion, [S.mens], IMG.plaidShirt),
  product("11", "Corset With Black Skirt", "Two-piece corset top and midi skirt set. Launch discount - was 2,500, now 2,100.", 2100, 14, C.fashion, [S.womens], IMG.corset, { new: true }),
  product("12", "Dress Pea", "Flowy day dress with a fitted waist and short sleeves for warm evenings.", 1750, 9, C.fashion, [S.womens], IMG.dressPea),
  product("13", "Nike Air Jordan 1 Red And Black", "The iconic high-top silhouette in red and black leather with Air-Sole cushioning.", 5900, 10, C.fashion, [S.shoes], IMG.jordan1, { top: true }),
  product("14", "Calvin Klein Heel Shoes", "Leather block heels with the CK logo strap. Sale price - was 3,900, now 3,450.", 3450, 2, C.fashion, [S.shoes], IMG.ckHeels),
  product("15", "Vintage Baseball Cap", "Washed cotton cap with an embroidered logo and adjustable strap.", 320, 20, C.fashion, [S.hats], IMG.cap, { isDeleted: true }),
  // Home & Kitchen
  product("16", "Boxed Blender", "700W countertop blender with two speeds and a pulse option, 1.5L glass jar.", 2350, 17, C.home, [S.kitchen], IMG.blender, { top: true }),
  product("17", "Carbon Steel Wok", "Pre-seasoned 34cm carbon steel wok with a long wooden handle for high-heat cooking.", 990, 22, C.home, [S.kitchen], IMG.wok),
  product("18", "Pan", "Everyday non-stick frying pan with an even-heating aluminium base, 28cm.", 640, 26, C.home, [S.kitchen], IMG.pan),
  product("19", "Annibale Colombo Sofa", "Handcrafted three-seat sofa in full-grain leather on a solid beech frame.", 46500, 7, C.home, [S.furniture], IMG.colomboSofa),
  product("20", "Knoll Saarinen Executive Conference Chair", "Swivel conference chair with a swivel base and wool-blend upholstery.", 12900, 0, C.home, [S.furniture], IMG.saarinenChair, { new: true }),
  // Beauty
  product("21", "Essence Mascara Lash Princess", "Sculpting volume mascara with a conic fiber brush for defined lashes.", 340, 40, C.beauty, [S.makeup], IMG.mascara),
  product("22", "Eyeshadow Palette with Mirror", "12-shade matte and shimmer palette with a built-in mirror and dual-ended brush.", 520, 33, C.beauty, [S.makeup], IMG.eyeshadow, { new: true }),
  product("23", "Calvin Klein CK One", "Fresh unisex citrus-amber eau de toilette, 200ml bottle.", 1850, 15, C.beauty, [S.perfumes], IMG.ckOne, { top: true }),
  product("24", "Dior J'adore", "Floral luminous eau de parfum with ylang-ylang, damascena rose and jasmine. Discounted - was 7,200, now 6,400.", 6400, 11, C.beauty, [S.perfumes], IMG.diorJadore),
  // Sports
  product("25", "Tennis Racket", "Lightweight graphite racket with a large sweet spot and pre-strung strings.", 1450, 19, C.sports, [S.racket], IMG.tennisRacket, { top: true }),
  product("26", "Feather Shuttlecock", "Tournament-grade feather shuttlecocks, tube of six, stable flight.", 210, 50, C.sports, [S.racket], IMG.shuttlecock),
  product("27", "Football", "Machine-stitched size-5 football with a butyl bladder for consistent bounce.", 480, 0, C.sports, [S.team], IMG.football),
  product("28", "Basketball", "Indoor/outdoor composite leather basketball with deep channels for grip. Introductory discount applied.", 620, 28, C.sports, [S.team], IMG.basketball, { new: true }),
];

// addresses carry explicit _id subdocuments (the app edits/deletes them by id)
const addresses = {
  mohamedHome: "650d000000000000000000d1",
  mohamedWork: "650d000000000000000000d2",
  saraHome: "650d000000000000000000d3",
  omarFlat: "650d000000000000000000d4",
  omarOffice: "650d000000000000000000d5",
  lailaHome: "650d000000000000000000d6",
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
  console.log("\nLogins (username / password):");
  console.log("  admin   / Admin@123  (admin)");
  console.log("  mohamed / User@123   (cart has a price-changed item)");
  console.log("  sara    / User@123");
  console.log("  omar    / User@123   (no default address)");
  console.log("  laila   / User@123   (blocked - login refused)");
  console.log("  karim   / User@123   (no addresses yet)");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
