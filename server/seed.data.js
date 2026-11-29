/**
 * Shared catalog data for the dev seed (seed.js) and the production seed
 * (seed.prod.js): categories, subcategories and products only.
 *
 * All product images are absolute CDN URLs (cdn.dummyjson.com, verified
 * with HTTP 200) - no local files are needed in server/uploads.
 */
const mongoose = require("mongoose");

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

module.exports = { castIds, C, S, pid, categories, subcategories, products };
