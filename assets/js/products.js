/* ============================================================
   PRODUCT DATA - single source of truth for the home page sliders,
   the product wall, the lightbox and the catalogue page.
   Mark a product as a latest arrival with  isNew: true  (shown first, with a
   "New" badge, in the Latest Arrivals filter and on the home page).
   Optional  images: ["extra1.webp", ...]  adds more photos to the product page
   (the first image is src). Every product gets its own page in /product/.
   After editing, run:  python tools/build_seo.py
   (regenerates the static catalogue HTML, structured data and sitemap)
   ============================================================ */
const madhubaniItems = [
  { src: "assets/img/products/madhubani/madhubani-art-on-saree.webp", label: "Saree", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-saree-variant.webp", label: "Saree — Variant", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-shirt.webp", label: "Shirt", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-shoes.webp", label: "Shoes", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-jeans.webp", label: "Jeans", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-silk-fabric.webp", label: "Silk Fabric", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-cotton-fabric.webp", label: "Cotton Fabric", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-jute-fabric.webp", label: "Jute Fabric", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-table-lamp.webp", label: "Table Lamp", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-wall-board.webp", label: "Wall Board", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-pen-stand.webp", label: "Pen Stand", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-mobile-cover.webp", label: "Mobile Cover", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-photo-frame.webp", label: "Photo Frame", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-bedsheets.webp", label: "Bedsheets", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-coffee-mug.webp", label: "Coffee Mug", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-cushion.webp", label: "Cushion", cat: "Madhubani Art" },
  { src: "assets/img/products/madhubani/madhubani-art-on-diary.webp", label: "Diary", cat: "Madhubani Art" }
];

const handmadeItems = [
  { src: "assets/img/products/crochet/crochet-tote-sunflower-granny-square.webp", label: "Crochet Tote — Sunflower Granny Square", cat: "Crochet Bags", isNew: true },
  { src: "assets/img/products/crochet/crochet-tote-sunflower-with-strawberry-charm.webp", label: "Crochet Tote — Sunflower with Strawberry Charm", cat: "Crochet Bags", isNew: true },
  { src: "assets/img/products/crochet/crochet-tote-red-sunflower.webp", label: "Crochet Tote — Red Sunflower", cat: "Crochet Bags", isNew: true },
  { src: "assets/img/products/crochet/crochet-hobo-bag-cream-with-red-roses.webp", label: "Crochet Hobo Bag — Cream with Red Roses", cat: "Crochet Bags", isNew: true },
  { src: "assets/img/products/crochet/crochet-hobo-bag-beige-with-pink-roses.webp", label: "Crochet Hobo Bag — Beige with Pink Roses", cat: "Crochet Bags", isNew: true },
  { src: "assets/img/products/pouches/cosmetic-pouch-peach-floral.webp", label: "Cosmetic Pouch — Peach Floral", cat: "Pouches" },
  { src: "assets/img/products/pouches/cosmetic-pouch-blue-elephant.webp", label: "Cosmetic Pouch — Blue Elephant", cat: "Pouches" },
  { src: "assets/img/products/pouches/cosmetic-pouch-sage-green.webp", label: "Cosmetic Pouch — Sage Green", cat: "Pouches" },
  { src: "assets/img/products/bags/tote-bag-peach-floral.webp", label: "Tote Bag — Peach Floral", cat: "Bags" },
  { src: "assets/img/products/home/bolster-cushion-sage-green.webp", label: "Bolster Cushion — Sage Green", cat: "Home & Cushions" },
  { src: "assets/img/products/home/cushion-cover-ruffled-border.webp", label: "Cushion Cover — Ruffled Border", cat: "Home & Cushions" },
  { src: "assets/img/products/crochet/crochet-sunflower.webp", label: "Crochet Sunflower", cat: "Crochet" },
  { src: "assets/img/products/crochet/crochet-tulip.webp", label: "Crochet Tulip", cat: "Crochet" },
  { src: "assets/img/products/garments/hooded-puffer-jacket.webp", label: "Hooded Puffer Jacket", cat: "Garments" },
  { src: "assets/img/products/crochet/elephant-toy.webp", label: "Elephant Toy", cat: "Crochet" },
  { src: "assets/img/products/accessories/hair-rubber-band.webp", label: "Hair Rubber Band", cat: "Accessories", images: ["assets/img/products/accessories/hair-rubber-band-life1.webp", "assets/img/products/accessories/hair-rubber-band-life2.webp", "assets/img/products/accessories/hair-rubber-band-life3.webp", "assets/img/products/accessories/hair-rubber-band-life4.webp"] },
  { src: "assets/img/products/bags/laptop-bag-light-orange-floral.webp", label: "Laptop Bag — Light Orange Floral", cat: "Bags" },
  { src: "assets/img/products/bags/laptop-bag-ocean-green-floral.webp", label: "Laptop Bag — Ocean Green Floral", cat: "Bags" },
  { src: "assets/img/products/bags/laptop-bag-red-floral.webp", label: "Laptop Bag — Red Floral", cat: "Bags" },
  { src: "assets/img/products/bags/laptop-bag-blue-grid.webp", label: "Laptop Bag — Blue Grid", cat: "Bags" },
  { src: "assets/img/products/bags/laptop-bag-pink-grid.webp", label: "Laptop Bag — Pink Grid", cat: "Bags" },
  { src: "assets/img/products/pouches/cosmetic-pouch-ocean-green-floral-grid.webp", label: "Cosmetic Pouch — Ocean Green Floral Grid", cat: "Pouches", images: ["assets/img/products/pouches/cosmetic-pouch-ocean-green-floral-grid-life1.webp"] },
  { src: "assets/img/products/pouches/cosmetic-pouch-mud-floral.webp", label: "Cosmetic Pouch — Mud Floral", cat: "Pouches" },
  { src: "assets/img/products/pouches/cosmetic-pouch-peach-ocean-green-grid.webp", label: "Cosmetic Pouch — Peach Ocean Green Grid", cat: "Pouches" },
  { src: "assets/img/products/pouches/cosmetic-pouch-peach-ocean-green-grid-2.webp", label: "Cosmetic Pouch — Peach Ocean Green Grid", cat: "Pouches" },
  { src: "assets/img/products/pouches/cosmetic-pouch-peach-orange-grid.webp", label: "Cosmetic Pouch — Peach Orange Grid", cat: "Pouches", images: ["assets/img/products/pouches/cosmetic-pouch-peach-orange-grid-life1.webp"] },
  { src: "assets/img/products/pouches/cosmetic-pouch-pink-floral.webp", label: "Cosmetic Pouch — Pink Floral", cat: "Pouches" },
  { src: "assets/img/products/garments/blouse-patola-elephant-print.webp", label: "Blouse — Patola Elephant Print", cat: "Garments", images: ["assets/img/products/garments/blouse-patola-elephant-print-2.webp", "assets/img/products/garments/blouse-patola-elephant-print-3.webp", "assets/img/products/garments/blouse-patola-elephant-print-4.webp"], isNew: true },
  { src: "assets/img/products/garments/jacket-teal-zip.webp", label: "Jacket — Teal Zip-Front", cat: "Garments", images: ["assets/img/products/garments/jacket-teal-zip-life1.webp", "assets/img/products/garments/jacket-teal-zip-life2.webp", "assets/img/products/garments/jacket-teal-zip-life3.webp", "assets/img/products/garments/jacket-teal-zip-life4.webp"], isNew: true },
  { src: "assets/img/products/garments/block-print-shirt-indigo-leaf.webp", label: "Block Print Shirt — Indigo Leaf", cat: "Garments", images: ["assets/img/products/garments/block-print-shirt-indigo-leaf-life1.webp", "assets/img/products/garments/block-print-shirt-indigo-leaf-life2.webp", "assets/img/products/garments/block-print-shirt-indigo-leaf-life3.webp"], isNew: true },
  { src: "assets/img/products/garments/kids-shirt-bear-print.webp", label: "Kids Shirt — Bear Print", cat: "Garments", images: ["assets/img/products/garments/kids-shirt-bear-print-life1.webp", "assets/img/products/garments/kids-shirt-bear-print-life2.webp", "assets/img/products/garments/kids-shirt-bear-print-life3.webp"], isNew: true },
  { src: "assets/img/products/garments/kids-shorts-bear-print.webp", label: "Kids Shorts — Bear Print", cat: "Garments", images: ["assets/img/products/garments/kids-shorts-bear-print-life1.webp", "assets/img/products/garments/kids-shorts-bear-print-life2.webp"], isNew: true }
];

// Combined product list for the product wall + lightbox
const showcaseItems = [...madhubaniItems, ...handmadeItems];

// Filtered list currently shown on the catalogue page (the lightbox walks this)
const catalogueItems = [];

function altOf(it) {
  return it.label + ' — handmade by women artisans at Project Hunar';
}
