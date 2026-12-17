import { PrismaClient, CategoryType, CustomerType, OrderChannel, OrderStatus, EnquiryType, EnquiryStatus, ContactStatus, ExpenseCategory } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding ShroomBari MariaDB database...");

  const today = new Date();
  const daysAgo = (n: number) => new Date(today.getTime() - n * 24 * 60 * 60 * 1000);

  // 1. Roles
  const adminRole = await prisma.role.upsert({
    where: { name: "ADMIN" },
    update: {},
    create: { name: "ADMIN", description: "Full system and dashboard administrator" },
  });
  const staffRole = await prisma.role.upsert({
    where: { name: "STAFF" },
    update: {},
    create: { name: "STAFF", description: "Farm inventory and order operations staff" },
  });
  await prisma.role.upsert({
    where: { name: "CUSTOMER" },
    update: {},
    create: { name: "CUSTOMER", description: "Storefront customer account" },
  });

  // 2. Admin & Staff Users
  const adminPasswordHash = await bcrypt.hash("Admin@12345", 10);
  const staffPasswordHash = await bcrypt.hash("Staff@12345", 10);

  await prisma.user.upsert({
    where: { email: "admin@shroombari.com" },
    update: { roleId: adminRole.id, isActive: true },
    create: {
      name: "Abinash Swain",
      email: "admin@shroombari.com",
      passwordHash: adminPasswordHash,
      phone: "+91 82607 86910",
      roleId: adminRole.id,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: "staff@shroombari.com" },
    update: { roleId: staffRole.id, isActive: true },
    create: {
      name: "Priya Kulkarni",
      email: "staff@shroombari.com",
      passwordHash: staffPasswordHash,
      phone: "+91 98765 43211",
      roleId: staffRole.id,
      isActive: true,
    },
  });

  // 3. Company Settings
  await prisma.companySetting.upsert({
    where: { id: "default" },
    update: {
      companyName: "ShroomBari Pvt. Ltd.",
      tagline: "Freshness for a Healthier Tomorrow",
      email: "hello@shroombari.com",
      phone: "+91 82607 86910",
      whatsappNumber: "918260786910",
      address: "147, Plot No 1156, Kalajhari Rd, Dhaua",
      cityState: "Dhaua, Odisha, India",
      announcementText: "Dawn-harvested Odisha Palachatu, Button & Oyster Mushrooms — Same-day Farm Dispatch Available!",
    },
    create: {
      id: "default",
      companyName: "ShroomBari Pvt. Ltd.",
      tagline: "Freshness for a Healthier Tomorrow",
      email: "hello@shroombari.com",
      phone: "+91 82607 86910",
      whatsappNumber: "918260786910",
      address: "147, Plot No 1156, Kalajhari Rd, Dhaua",
      cityState: "Dhaua, Odisha, India",
      businessHours: "Mon - Sun: 6:00 AM - 8:00 PM",
      announcementText: "Dawn-harvested Odisha Palachatu, Button & Oyster Mushrooms — Same-day Farm Dispatch Available!",
      announcementActive: true,
    },
  });

  // 4. Categories
  const mushroomCat = await prisma.category.upsert({
    where: { slug: "fresh-mushrooms" },
    update: {},
    create: {
      name: "Fresh Mushrooms",
      slug: "fresh-mushrooms",
      type: CategoryType.MUSHROOM,
      description: "Organically cultivated oyster, button, shiitake, and milky mushrooms harvested fresh every morning.",
      imageUrl: "/images/mushroom-oyster.jpg",
      displayOrder: 1,
      isActive: true,
    },
  });

  const driedMushroomCat = await prisma.category.upsert({
    where: { slug: "dried-mushrooms" },
    update: { isActive: true, displayOrder: 2 },
    create: {
      name: "Dried Mushrooms",
      slug: "dried-mushrooms",
      type: CategoryType.MUSHROOM,
      description: "Solar-dehydrated gourmet oyster and shiitake mushrooms with 6-month natural shelf life.",
      imageUrl: "/images/mushroom-shiitake.jpg",
      displayOrder: 2,
      isActive: true,
    },
  });

  const fishCat = await prisma.category.upsert({
    where: { slug: "freshwater-fish" },
    update: { displayOrder: 3 },
    create: {
      name: "Freshwater Fish",
      slug: "freshwater-fish",
      type: CategoryType.FISH,
      description: "Clean, chemical-free Rohu, Katla, Tilapia, and river fish raised in aerated freshwater ponds.",
      imageUrl: "/images/fish-rohu.jpg",
      displayOrder: 3,
      isActive: true,
    },
  });

  const organicAgriCat = await prisma.category.upsert({
    where: { slug: "organic-agriculture" },
    update: { isActive: true, displayOrder: 4 },
    create: {
      name: "Organic Agriculture",
      slug: "organic-agriculture",
      type: CategoryType.ORGANIC_AGRI,
      description: "Seasonal organic produce, microgreens, and artisanal farm foods.",
      imageUrl: "/images/about-farm.jpg",
      displayOrder: 4,
      isActive: true,
    },
  });

  // 5. Products + Images + Inventory
  const productsSeed = [
    {
      name: "Pearl Oyster Mushroom",
      slug: "pearl-oyster-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Tender, velvety pearl oyster clusters harvested at dawn for delicate stir-fries and curries.",
      description:
        "Cultivated on sterilized organic paddy straw inside climate-controlled grow houses, our Pearl Oyster Mushrooms (Pleurotus ostreatus) are harvested every morning at 5:30 AM and packed without chemical whiteners or preservatives.",
      pricePerKg: 240,
      minOrderKg: 0.5,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Fresh Pearl Oyster Mushroom (Pleurotus ostreatus) | ShroomBari",
      seoDescription: "Buy farm-fresh organic Pearl Oyster Mushrooms harvested daily by ShroomBari Pvt. Ltd.",
      variety: "Pleurotus ostreatus (Pearl White)",
      growingMethod: "Organic paddy-straw vertical rack cultivation",
      freshnessInfo: "Harvested 5:30 AM daily; zero chemical preservatives; 4-hour cold dispatch",
      shelfLifeDays: 4,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-oyster.jpg",
      stockKg: 48.5,
      lowStockThresholdKg: 12,
      batchCode: "FF-MUSH-OYS-101",
    },
    {
      name: "Organic White Button Mushroom",
      slug: "organic-white-button-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Crisp, firm closed-cap white button mushrooms ideal for everyday cooking and gourmet kitchens.",
      description:
        "Grown on pasteurized organic compost beds with filtered RO misting, our White Button Mushrooms deliver clean earthy aroma, firm bite, and zero soil residue.",
      pricePerKg: 220,
      minOrderKg: 0.5,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Organic White Button Mushroom | ShroomBari",
      seoDescription: "Order crisp pesticide-free White Button Mushrooms directly from ShroomBari farms.",
      variety: "Agaricus bisporus",
      growingMethod: "Climate-controlled pasteurized compost beds",
      freshnessInfo: "Hand-picked closed-cap grade A; pre-cooled within 30 minutes of harvest",
      shelfLifeDays: 5,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-button.jpg",
      stockKg: 64.0,
      lowStockThresholdKg: 15,
      batchCode: "FF-MUSH-BTN-102",
    },
    {
      name: "Forest Shiitake Mushroom",
      slug: "forest-shiitake-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Rich, savory umami shiitake caps grown on hardwood logs for chefs and wellness kitchens.",
      description:
        "Slow-grown on natural hardwood sawdust blocks in high-humidity misty rooms, ShroomBari Shiitake Mushrooms boast deep brown velvety caps, rich umami depth, and high natural ergosterol.",
      pricePerKg: 680,
      minOrderKg: 0.5,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Fresh Forest Shiitake Mushroom | ShroomBari",
      seoDescription: "Premium fresh hardwood-grown Shiitake mushrooms from ShroomBari Pvt. Ltd.",
      variety: "Lentinula edodes",
      growingMethod: "Hardwood sawdust log cultivation",
      freshnessInfo: "Picked at optimal 75% cap expansion for peak aroma and shelf stability",
      shelfLifeDays: 7,
      harvestDate: daysAgo(1),
      imageUrl: "/images/mushroom-shiitake.jpg",
      stockKg: 8.5,
      lowStockThresholdKg: 10,
      batchCode: "FF-MUSH-SHK-103",
    },
    {
      name: "Farm Milky White Mushroom",
      slug: "farm-milky-white-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Meaty, thick-stemmed tropical milky mushrooms with excellent texture and longer fridge life.",
      description:
        "Native tropical Calocybe indica mushrooms prized for their meaty texture that holds shape in biryanis, tikka grills, and hearty gravies without turning soggy.",
      pricePerKg: 260,
      minOrderKg: 1.0,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Fresh Milky White Mushroom (Calocybe indica) | ShroomBari",
      seoDescription: "Buy meaty farm-fresh Milky White Mushrooms for retail and restaurant kitchens.",
      variety: "Calocybe indica",
      growingMethod: "Natural casing soil organic substrate beds",
      freshnessInfo: "Naturally resilient; stays crisp for up to 6 days refrigerated",
      shelfLifeDays: 6,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-milky.jpg",
      stockKg: 34.0,
      lowStockThresholdKg: 10,
      batchCode: "FF-MUSH-MLK-104",
    },
    {
      name: "Sun-Dried Oyster Mushroom Slices",
      slug: "sun-dried-oyster-slices",
      categoryId: driedMushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Solar-dehydrated organic oyster mushroom slices with intense savory flavor and 6-month shelf life.",
      description:
        "Carefully sliced and gently dehydrated in closed solar-assisted dryers to preserve protein, fiber, and umami flavor without sulfites. Ideal for broths, curries, ramen, and restaurant pantry storage.",
      pricePerKg: 1150,
      minOrderKg: 0.5,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Sun-Dried Oyster Mushroom Slices | ShroomBari",
      seoDescription: "Chemical-free dehydrated Oyster mushroom slices from ShroomBari Pvt. Ltd.",
      variety: "Dehydrated Pleurotus ostreatus",
      growingMethod: "Closed-chamber solar dehydration",
      freshnessInfo: "100% pure dried mushroom; rehydrates in 15 mins warm water",
      shelfLifeDays: 180,
      harvestDate: daysAgo(2),
      imageUrl: "/images/mushroom-oyster.jpg",
      stockKg: 22.0,
      lowStockThresholdKg: 5,
      batchCode: "FF-DRIED-OYS-105",
    },
    {
      name: "Dehydrated Shiitake Gourmet Caps",
      slug: "dehydrated-shiitake-caps",
      categoryId: driedMushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Whole air-dried gourmet Shiitake caps prized by chefs for deep umami stocks and Asian bowls.",
      description:
        "Harvested from hardwood log cultivation and slow-dried at controlled low temperatures to concentrate natural guanylate umami compounds.",
      pricePerKg: 1850,
      minOrderKg: 0.5,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Dehydrated Shiitake Gourmet Caps | ShroomBari",
      seoDescription: "Premium dried Shiitake mushroom caps for gourmet kitchens and wellness.",
      variety: "Dehydrated Lentinula edodes",
      growingMethod: "Hardwood log & low-temp dehydration",
      freshnessInfo: "Zero preservatives; sealed moisture-barrier pouches",
      shelfLifeDays: 240,
      harvestDate: daysAgo(3),
      imageUrl: "/images/mushroom-shiitake.jpg",
      stockKg: 14.0,
      lowStockThresholdKg: 5,
      batchCode: "FF-DRIED-SHK-106",
    },
    {
      name: "Odisha Palachatu (Paddy Straw Mushroom)",
      slug: "odisha-palachatu-paddy-straw-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Authentic Odisha Palachatu harvested at tender bud stage on golden paddy straw — prized for Chhatu Besara & curries.",
      description:
        "Odisha's most cherished traditional mushroom (Volvariella volvacea), locally called Palachatu (ପାଳ ଛତୁ). Cultivated organically on clean monsoon-cured paddy straw beds and harvested early morning before veil break for unmatched sweetness and meaty bite.",
      pricePerKg: 320,
      minOrderKg: 0.5,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Fresh Odisha Palachatu Paddy Straw Mushroom | ShroomBari",
      seoDescription: "Buy authentic fresh Odisha Palachatu (Paddy Straw Mushroom / Volvariella volvacea) direct from ShroomBari farms.",
      variety: "Volvariella volvacea (Palachatu)",
      growingMethod: "Traditional Odisha paddy-straw raised beds",
      freshnessInfo: "Picked at tight egg-bud stage at 5:30 AM; zero preservatives",
      shelfLifeDays: 3,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-palachatu.jpg",
      stockKg: 55.0,
      lowStockThresholdKg: 12,
      batchCode: "FF-OD-PAL-107",
    },
    {
      name: "Cremini Brown Button Mushroom",
      slug: "cremini-brown-button-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Firm, deep-flavored brown button mushrooms with lower moisture for roasting, tandoor, and rich gravies.",
      description:
        "A rich gourmet cousin of the White Button Mushroom (Agaricus bisporus), grown in climate-controlled pasteurized compost rooms for deeper earthy flavor and firmer texture.",
      pricePerKg: 260,
      minOrderKg: 0.5,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Fresh Cremini Brown Button Mushroom | ShroomBari",
      seoDescription: "Order firm, earthy Cremini Brown Button Mushrooms harvested daily by ShroomBari.",
      variety: "Agaricus bisporus (Cremini Button)",
      growingMethod: "Climate-controlled pasteurized compost beds",
      freshnessInfo: "Hand-sorted Grade A firm caps; pre-cooled within 30 mins",
      shelfLifeDays: 6,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-button.jpg",
      stockKg: 42.0,
      lowStockThresholdKg: 10,
      batchCode: "FF-MUSH-CRM-108",
    },
    {
      name: "Odisha Dhingri Grey Oyster Mushroom",
      slug: "odisha-grey-oyster-dhingri",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Crisp, quick-cooking grey Dhingri oyster clusters cultivated across Odisha rural farm units.",
      description:
        "High-protein Pleurotus sajor-caju mushrooms (locally known as Dhingri Chhatu) grown on steam-sterilized paddy straw bags with filtered water misting.",
      pricePerKg: 230,
      minOrderKg: 0.5,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Odisha Dhingri Grey Oyster Mushroom | ShroomBari",
      seoDescription: "Farm-fresh Odisha Dhingri Grey Oyster mushrooms delivered daily.",
      variety: "Pleurotus sajor-caju (Dhingri)",
      growingMethod: "Sterilized paddy-straw bag cultivation",
      freshnessInfo: "Harvested daily; crisp velvety margins",
      shelfLifeDays: 4,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-oyster.jpg",
      stockKg: 46.0,
      lowStockThresholdKg: 10,
      batchCode: "FF-OD-DHN-109",
    },
    {
      name: "Sun-Dried Odisha Palachatu",
      slug: "sun-dried-odisha-palachatu",
      categoryId: driedMushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Solar-dehydrated authentic Odisha Palachatu (Sukha Palachatu) — soak 15 mins for traditional curries year-round.",
      description:
        "Fresh Odisha Paddy Straw Mushrooms gently sliced and dehydrated in hygienic solar dryers so families and Odia kitchens worldwide can enjoy authentic Palachatu flavor in every season.",
      pricePerKg: 1450,
      minOrderKg: 0.5,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Sun-Dried Odisha Palachatu (Sukha Chhatu) | ShroomBari",
      seoDescription: "Buy hygienic solar-dried Odisha Palachatu paddy straw mushrooms with 8-month shelf life.",
      variety: "Dehydrated Volvariella volvacea",
      growingMethod: "Hygienic closed solar dehydration",
      freshnessInfo: "Zero sulfites; 8-month airtight freshness",
      shelfLifeDays: 240,
      harvestDate: daysAgo(2),
      imageUrl: "/images/mushroom-palachatu.jpg",
      stockKg: 18.0,
      lowStockThresholdKg: 5,
      batchCode: "FF-OD-DPAL-110",
    },
    {
      name: "Lion's Mane Gourmet Mushroom",
      slug: "lions-mane-gourmet-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Rare functional white Lion's Mane mushrooms prized for crab-like culinary texture and cognitive wellness.",
      description:
        "Cultivated in mist-balanced clean rooms on hardwood sawdust blocks, our fresh Lion's Mane (Hericium erinaceus) offers tender, juicy filaments ideal for pan-searing, wellness broths, and chef specials.",
      pricePerKg: 750,
      minOrderKg: 0.5,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Fresh Lion's Mane Mushroom (Hericium erinaceus) | ShroomBari",
      seoDescription: "Buy fresh functional Lion's Mane gourmet mushrooms direct from ShroomBari.",
      variety: "Hericium erinaceus",
      growingMethod: "Hardwood sawdust substrate in HEPA-filtered rooms",
      freshnessInfo: "Harvested fresh at peak cascading spine length",
      shelfLifeDays: 5,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-lions-mane.jpg",
      stockKg: 14.0,
      lowStockThresholdKg: 5,
      batchCode: "FF-MUSH-LMN-111",
    },
    {
      name: "King Oyster Mushroom",
      slug: "king-oyster-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Thick, meaty gourmet King Trumpet stems ideal for grilling, medallions, and high-heat stir fries.",
      description:
        "Known as King Trumpet (Pleurotus eryngii), these thick-stemmed mushrooms hold a firm, savory bite when seared in butter, garlic, or tandoori marinades.",
      pricePerKg: 480,
      minOrderKg: 0.5,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Fresh King Oyster Mushroom (Pleurotus eryngii) | ShroomBari",
      seoDescription: "Order meaty gourmet King Oyster mushrooms directly from ShroomBari farms.",
      variety: "Pleurotus eryngii",
      growingMethod: "Cold-fruiting organic bottle & bag cultivation",
      freshnessInfo: "Dense firm stems; stays crisp up to 7 days chilled",
      shelfLifeDays: 7,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-milky.jpg",
      stockKg: 22.0,
      lowStockThresholdKg: 6,
      batchCode: "FF-MUSH-KNG-112",
    },
    {
      name: "Pink Rose Oyster Mushroom",
      slug: "pink-rose-oyster-mushroom",
      categoryId: mushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Vibrant coral-pink oyster mushroom clusters grown natively in warm Odisha coastal humidity.",
      description:
        "Pleurotus djamor thrives naturally in Odisha's tropical warmth, offering bright rose-pink petals with crisp smoky-bacon-like flavor when pan-roasted.",
      pricePerKg: 290,
      minOrderKg: 0.5,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Fresh Pink Rose Oyster Mushroom | ShroomBari",
      seoDescription: "Fresh vibrant Pink Oyster mushrooms cultivated in Odisha by ShroomBari.",
      variety: "Pleurotus djamor (Pink Oyster)",
      growingMethod: "Paddy-straw organic tropical grow houses",
      freshnessInfo: "Morning-picked vibrant pink clusters",
      shelfLifeDays: 3,
      harvestDate: daysAgo(0),
      imageUrl: "/images/mushroom-oyster.jpg",
      stockKg: 26.0,
      lowStockThresholdKg: 8,
      batchCode: "FF-OD-PNK-113",
    },
    {
      name: "Organic Oyster Mushroom Powder",
      slug: "organic-oyster-mushroom-powder",
      categoryId: driedMushroomCat.id,
      productType: CategoryType.MUSHROOM,
      shortDescription: "Finely milled 100% pure solar-dried Oyster mushroom protein & umami superfood powder.",
      description:
        "Made exclusively from sun-dried organic Pearl Oyster mushrooms milled at low temperature — stir into rotis, soups, baby food, gravies, or smoothies for natural plant protein, Vitamin D, and umami.",
      pricePerKg: 1250,
      minOrderKg: 0.5,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Organic Oyster Mushroom Powder | ShroomBari",
      seoDescription: "100% pure sun-dried Oyster mushroom powder with zero additives.",
      variety: "Milled Pleurotus ostreatus",
      growingMethod: "Solar-dehydrated & cold stone-milled",
      freshnessInfo: "100% single-ingredient powder; 9-month airtight freshness",
      shelfLifeDays: 270,
      harvestDate: daysAgo(1),
      imageUrl: "/images/mushroom-oyster.jpg",
      stockKg: 16.0,
      lowStockThresholdKg: 5,
      batchCode: "FF-MUSH-PWD-114",
    },
    {
      name: "Organic Microgreens & Agro Pack",
      slug: "organic-microgreens-farm-box",
      categoryId: organicAgriCat.id,
      productType: CategoryType.ORGANIC_AGRI,
      shortDescription: "Upcoming organic agriculture division: pesticide-free sunflower microgreens & spent-mushroom compost pack.",
      description:
        "Part of ShroomBari Pvt. Ltd.'s circular agriculture expansion — nutrient-dense microgreens cultivated using our recycled organic mushroom substrate.",
      pricePerKg: 320,
      minOrderKg: 1.0,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Organic Microgreens & Agro Pack | ShroomBari",
      seoDescription: "Circular organic agriculture products from ShroomBari Pvt. Ltd.",
      variety: "Organic Expansion Line",
      growingMethod: "Recycled mushroom substrate beds",
      freshnessInfo: "Harvested fresh in living trays",
      shelfLifeDays: 5,
      harvestDate: daysAgo(0),
      imageUrl: "/images/about-farm.jpg",
      stockKg: 18.0,
      lowStockThresholdKg: 5,
      batchCode: "FF-AGRO-301",
    },
    {
      name: "Fresh River Rohu",
      slug: "fresh-river-rohu",
      categoryId: fishCat.id,
      productType: CategoryType.FISH,
      shortDescription: "Sweet-fleshed Grade A freshwater Rohu harvested from aerated ponds and dispatched chilled on flake ice.",
      description:
        "Raised on balanced plant-protein feed in clean, aerated freshwater ponds free of antibiotics or formalin. Harvested per batch order, hygienically gutted, and packed in food-grade ice boxes.",
      pricePerKg: 290,
      minOrderKg: 1.0,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Fresh River Rohu (Labeo rohita) | ShroomBari Aquaculture",
      seoDescription: "Order chemical-free Grade A fresh Rohu fish directly from ShroomBari aquaculture ponds.",
      species: "Labeo rohita",
      sizeOrGrade: "Grade A (1.2 - 1.8 kg whole fish)",
      waterSource: "Spring-fed aerated freshwater pond",
      catchDate: daysAgo(0),
      cleaningOptions: "Whole Cleaned, Bengali Curry Cut, Thick Steaks",
      imageUrl: "/images/fish-rohu.jpg",
      stockKg: 78.0,
      lowStockThresholdKg: 15,
      batchCode: "FF-FISH-ROH-201",
    },
    {
      name: "Prime Freshwater Katla",
      slug: "prime-freshwater-katla",
      categoryId: fishCat.id,
      productType: CategoryType.FISH,
      shortDescription: "Rich, succulent Jumbo Katla prized for traditional curries, kalia, and festive family meals.",
      description:
        "Our Prime Katla grows in low-density bio-filtered ponds ensuring clean mineral taste with zero muddy aftertaste. Delivered chilled between 0°C and 4°C within hours of harvest.",
      pricePerKg: 340,
      minOrderKg: 1.0,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Prime Freshwater Katla (Catla catla) | ShroomBari",
      seoDescription: "Buy fresh Jumbo Grade Katla freshwater fish direct from ShroomBari ponds.",
      species: "Catla catla",
      sizeOrGrade: "Jumbo Grade (1.8 - 2.5 kg)",
      waterSource: "Bio-filtered freshwater aquaculture pond",
      catchDate: daysAgo(0),
      cleaningOptions: "Whole Gutted, Curry Steaks, Head & Collar Included",
      imageUrl: "/images/fish-katla-tilapia.jpg",
      stockKg: 44.0,
      lowStockThresholdKg: 15,
      batchCode: "FF-FISH-KAT-202",
    },
    {
      name: "Boneless Freshwater Tilapia Fillets",
      slug: "freshwater-tilapia-fillets",
      categoryId: fishCat.id,
      productType: CategoryType.FISH,
      shortDescription: "Mild, flaky skinless boneless Tilapia fillets ready for pan-searing, grilling, and meal prep.",
      description:
        "Grown in clean recirculating freshwater tanks and precision-filleted in our chilled hygiene room. High lean protein, mild clean flavor, zero pin bones.",
      pricePerKg: 380,
      minOrderKg: 1.0,
      isFeatured: true,
      isAvailable: true,
      seoTitle: "Boneless Freshwater Tilapia Fillets | ShroomBari",
      seoDescription: "Clean, mild skinless Tilapia fillets from ShroomBari aquaculture farms.",
      species: "Oreochromis niloticus",
      sizeOrGrade: "Export Fillet Grade (180-240g per fillet)",
      waterSource: "Recirculating clean aquaculture tanks",
      catchDate: daysAgo(0),
      cleaningOptions: "Skinless Boneless Fillets, Whole Cleaned",
      imageUrl: "/images/fish-katla-tilapia.jpg",
      stockKg: 29.5,
      lowStockThresholdKg: 10,
      batchCode: "FF-FISH-TIL-203",
    },
    {
      name: "River Pangasius Steaks",
      slug: "river-pangasius-steaks",
      categoryId: fishCat.id,
      productType: CategoryType.FISH,
      shortDescription: "Tender white-meat river Pangasius steaks ideal for coastal curries, fry, and catering.",
      description:
        "Sustainably farmed freshwater Pangasius harvested under strict water-quality telemetry and cut into uniform steaks for homes and HORECA kitchens.",
      pricePerKg: 260,
      minOrderKg: 1.0,
      isFeatured: false,
      isAvailable: true,
      seoTitle: "Fresh River Pangasius Steaks | ShroomBari",
      seoDescription: "Buy tender freshwater Pangasius steaks direct from ShroomBari Pvt. Ltd.",
      species: "Pangasianodon hypophthalmus",
      sizeOrGrade: "Standard Grade (1.0 - 1.5 kg)",
      waterSource: "Flow-through freshwater ponds",
      catchDate: daysAgo(1),
      cleaningOptions: "Uniform Steaks, Boneless Cubes",
      imageUrl: "/images/fish-rohu.jpg",
      stockKg: 6.5,
      lowStockThresholdKg: 10,
      batchCode: "FF-FISH-PNG-204",
    },
  ];

  const createdProducts: Record<string, { id: string; name: string; pricePerKg: number }> = {};

  for (const item of productsSeed) {
    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        name: item.name,
        categoryId: item.categoryId,
        productType: item.productType,
        shortDescription: item.shortDescription,
        description: item.description,
        pricePerKg: item.pricePerKg,
        minOrderKg: item.minOrderKg,
        isFeatured: item.isFeatured,
        isAvailable: item.isAvailable,
        seoTitle: item.seoTitle,
        seoDescription: item.seoDescription,
        variety: item.variety ?? null,
        growingMethod: item.growingMethod ?? null,
        freshnessInfo: item.freshnessInfo ?? null,
        shelfLifeDays: item.shelfLifeDays ?? null,
        harvestDate: item.harvestDate ?? null,
        species: item.species ?? null,
        sizeOrGrade: item.sizeOrGrade ?? null,
        waterSource: item.waterSource ?? null,
        catchDate: item.catchDate ?? null,
        cleaningOptions: item.cleaningOptions ?? null,
      },
      create: {
        name: item.name,
        slug: item.slug,
        categoryId: item.categoryId,
        productType: item.productType,
        shortDescription: item.shortDescription,
        description: item.description,
        pricePerKg: item.pricePerKg,
        minOrderKg: item.minOrderKg,
        isFeatured: item.isFeatured,
        isAvailable: item.isAvailable,
        seoTitle: item.seoTitle,
        seoDescription: item.seoDescription,
        variety: item.variety ?? null,
        growingMethod: item.growingMethod ?? null,
        freshnessInfo: item.freshnessInfo ?? null,
        shelfLifeDays: item.shelfLifeDays ?? null,
        harvestDate: item.harvestDate ?? null,
        species: item.species ?? null,
        sizeOrGrade: item.sizeOrGrade ?? null,
        waterSource: item.waterSource ?? null,
        catchDate: item.catchDate ?? null,
        cleaningOptions: item.cleaningOptions ?? null,
      },
    });

    createdProducts[item.slug] = {
      id: product.id,
      name: product.name,
      pricePerKg: item.pricePerKg,
    };

    const existingImages = await prisma.productImage.count({
      where: { productId: product.id },
    });
    if (existingImages === 0) {
      await prisma.productImage.create({
        data: {
          productId: product.id,
          url: item.imageUrl,
          altText: item.name,
          isPrimary: true,
          sortOrder: 0,
        },
      });
    }

    await prisma.inventory.upsert({
      where: { productId: product.id },
      update: {
        stockKg: item.stockKg,
        lowStockThresholdKg: item.lowStockThresholdKg,
        harvestDate: item.harvestDate ?? item.catchDate ?? today,
        batchCode: item.batchCode,
      },
      create: {
        productId: product.id,
        stockKg: item.stockKg,
        reservedKg: 0,
        lowStockThresholdKg: item.lowStockThresholdKg,
        harvestDate: item.harvestDate ?? item.catchDate ?? today,
        batchCode: item.batchCode,
        notes: "Initial morning farm harvest batch",
      },
    });
  }

  // 6. Customers
  const cust1 = await prisma.customer.upsert({
    where: { phone: "+91 98201 11223" },
    update: {},
    create: {
      name: "Green Leaf Bistro",
      phone: "+91 98201 11223",
      email: "kitchen@greenleafbistro.in",
      address: "18 College Road, Nashik",
      city: "Nashik",
      customerType: CustomerType.WHOLESALE,
      notes: "Recurring hotel & restaurant partner (3x weekly delivery)",
    },
  });

  const cust2 = await prisma.customer.upsert({
    where: { phone: "+91 98204 55667" },
    update: {},
    create: {
      name: "Meera Joshi",
      phone: "+91 98204 55667",
      email: "meera.joshi@example.com",
      address: "B-402 Woodland Residency, Pune",
      city: "Pune",
      customerType: CustomerType.RETAIL,
    },
  });

  const cust3 = await prisma.customer.upsert({
    where: { phone: "+91 97650 88990" },
    update: {},
    create: {
      name: "Coastal Spice Kitchen",
      phone: "+91 97650 88990",
      email: "procurement@coastalspice.in",
      address: "Plot 9, Baner High Street, Pune",
      city: "Pune",
      customerType: CustomerType.WHOLESALE,
      notes: "Weekly bulk Rohu & Katla buyer",
    },
  });

  const cust4 = await prisma.customer.upsert({
    where: { phone: "+91 98901 33445" },
    update: {},
    create: {
      name: "Rohan Sharma",
      phone: "+91 98901 33445",
      email: "rohan.s@example.com",
      address: "12 Emerald Heights, Thane",
      city: "Thane",
      customerType: CustomerType.RETAIL,
    },
  });

  // 7. Historical & Recent Orders (for realistic analytics & order management)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0) {
    const oys = createdProducts["pearl-oyster-mushroom"];
    const btn = createdProducts["organic-white-button-mushroom"];
    const shk = createdProducts["forest-shiitake-mushroom"];
    const roh = createdProducts["fresh-river-rohu"];
    const kat = createdProducts["prime-freshwater-katla"];
    const til = createdProducts["freshwater-tilapia-fillets"];

    const seedOrders = [
      {
        orderNumber: "FF-2026-1001",
        customerId: cust1.id,
        status: OrderStatus.DELIVERED,
        orderChannel: OrderChannel.WHATSAPP,
        createdAt: daysAgo(5),
        expectedDeliveryDate: daysAgo(4),
        deliveryAddress: cust1.address,
        items: [
          { productId: oys.id, name: oys.name, price: oys.pricePerKg, qty: 12 },
          { productId: shk.id, name: shk.name, price: shk.pricePerKg, qty: 4 },
        ],
      },
      {
        orderNumber: "FF-2026-1002",
        customerId: cust3.id,
        status: OrderStatus.DELIVERED,
        orderChannel: OrderChannel.ADMIN,
        createdAt: daysAgo(4),
        expectedDeliveryDate: daysAgo(3),
        deliveryAddress: cust3.address,
        items: [
          { productId: roh.id, name: roh.name, price: roh.pricePerKg, qty: 20 },
          { productId: kat.id, name: kat.name, price: kat.pricePerKg, qty: 15 },
        ],
      },
      {
        orderNumber: "FF-2026-1003",
        customerId: cust2.id,
        status: OrderStatus.DISPATCHED,
        orderChannel: OrderChannel.WHATSAPP,
        createdAt: daysAgo(2),
        expectedDeliveryDate: daysAgo(0),
        deliveryAddress: cust2.address,
        items: [
          { productId: btn.id, name: btn.name, price: btn.pricePerKg, qty: 2 },
          { productId: til.id, name: til.name, price: til.pricePerKg, qty: 2 },
        ],
      },
      {
        orderNumber: "FF-2026-1004",
        customerId: cust1.id,
        status: OrderStatus.CONFIRMED,
        orderChannel: OrderChannel.WEBSITE,
        createdAt: daysAgo(1),
        expectedDeliveryDate: daysAgo(-1),
        deliveryAddress: cust1.address,
        items: [
          { productId: oys.id, name: oys.name, price: oys.pricePerKg, qty: 15 },
          { productId: btn.id, name: btn.name, price: btn.pricePerKg, qty: 10 },
        ],
      },
      {
        orderNumber: "FF-2026-1005",
        customerId: cust4.id,
        status: OrderStatus.PENDING,
        orderChannel: OrderChannel.WHATSAPP,
        createdAt: daysAgo(0),
        expectedDeliveryDate: daysAgo(-1),
        deliveryAddress: cust4.address,
        items: [
          { productId: roh.id, name: roh.name, price: roh.pricePerKg, qty: 3 },
          { productId: oys.id, name: oys.name, price: oys.pricePerKg, qty: 1.5 },
        ],
      },
    ];

    for (const o of seedOrders) {
      const subtotal = o.items.reduce((sum, i) => sum + i.price * i.qty, 0);
      await prisma.order.create({
        data: {
          orderNumber: o.orderNumber,
          customerId: o.customerId,
          status: o.status,
          orderChannel: o.orderChannel,
          subtotal,
          discount: 0,
          totalAmount: subtotal,
          expectedDeliveryDate: o.expectedDeliveryDate,
          deliveryAddress: o.deliveryAddress,
          createdAt: o.createdAt,
          items: {
            create: o.items.map((item) => ({
              productId: item.productId,
              productNameSnapshot: item.name,
              unitPriceSnapshot: item.price,
              quantityKg: item.qty,
              lineTotal: item.price * item.qty,
            })),
          },
        },
      });
    }
  }

  // 8. Enquiries & Contact Messages
  const existingEnquiries = await prisma.enquiry.count();
  if (existingEnquiries === 0) {
    await prisma.enquiry.createMany({
      data: [
        {
          customerId: cust1.id,
          productId: createdProducts["pearl-oyster-mushroom"].id,
          name: "Green Leaf Bistro",
          phone: "+91 98201 11223",
          email: "kitchen@greenleafbistro.in",
          enquiryType: EnquiryType.WHOLESALE,
          requestedProductName: "Pearl Oyster Mushroom",
          quantityKg: 25,
          expectedDelivery: "Every Tuesday & Friday",
          message: "Looking for weekly contract pricing for 25 kg Pearl Oyster and 15 kg White Button.",
          status: EnquiryStatus.QUOTED,
        },
        {
          customerId: cust2.id,
          productId: createdProducts["fresh-river-rohu"].id,
          name: "Meera Joshi",
          phone: "+91 98204 55667",
          enquiryType: EnquiryType.RETAIL_WHATSAPP,
          requestedProductName: "Fresh River Rohu",
          quantityKg: 3,
          expectedDelivery: "Tomorrow morning",
          message: "Please clean and cut into Bengali curry pieces.",
          whatsappUrl: "https://wa.me/919876543210",
          status: EnquiryStatus.NEW,
        },
        {
          customerId: cust3.id,
          productId: createdProducts["prime-freshwater-katla"].id,
          name: "Coastal Spice Kitchen",
          phone: "+91 97650 88990",
          enquiryType: EnquiryType.BULK_ORDER,
          requestedProductName: "Prime Freshwater Katla",
          quantityKg: 40,
          expectedDelivery: "This Weekend",
          message: "Need chilled crate delivery by 7 AM Saturday for catering event.",
          status: EnquiryStatus.CONTACTED,
        },
      ],
    });
  }

  const existingContacts = await prisma.contactMessage.count();
  if (existingContacts === 0) {
    await prisma.contactMessage.createMany({
      data: [
        {
          name: "Sandeep Kulkarni",
          email: "sandeep@freshmartagro.in",
          phone: "+91 98111 22334",
          subject: "Retail Supermarket Partnership Inquiry",
          message: "We run 4 organic food stores in Odisha and want to stock ShroomBari Oyster and Button mushrooms daily.",
          isRead: false,
          status: ContactStatus.NEW,
        },
        {
          name: "Ananya Verma",
          email: "ananya.v@example.com",
          phone: "+91 99220 44556",
          subject: "Farm Visit & Aquaculture Standards",
          message: "Do you allow weekend educational visits to see your mushroom grow rooms and fish ponds?",
          isRead: true,
          status: ContactStatus.REPLIED,
        },
      ],
    });
  }

  const existingExpenses = await prisma.expense.count();
  if (existingExpenses === 0) {
    await prisma.expense.createMany({
      data: [
        {
          title: "Oyster & Palachatu Mushroom Spawn",
          category: ExpenseCategory.SPAWN_SEEDS,
          amount: 1450,
          quantity: 12,
          unit: "kg",
          expenseDate: daysAgo(0),
          paymentMode: "UPI",
          notes: "Batch #SH-104 fresh spawn bags for Grow Room 1",
          recordedBy: "Abinash Swain",
        },
        {
          title: "Dry Paddy Straw Bundles",
          category: ExpenseCategory.SUBSTRATE_STRAW,
          amount: 980,
          quantity: 40,
          unit: "bundles",
          expenseDate: daysAgo(0),
          paymentMode: "Cash",
          notes: "Local harvest paddy straw from Kalajhari supplier",
          recordedBy: "Abinash Swain",
        },
        {
          title: "PP Growing & Retail Polybags",
          category: ExpenseCategory.PACKAGING,
          amount: 620,
          quantity: 500,
          unit: "pcs",
          expenseDate: daysAgo(1),
          paymentMode: "UPI",
          notes: "250g & 500g breathable retail packs",
          recordedBy: "Abinash Swain",
        },
        {
          title: "Farm Bed Preparation & Harvesting Labor",
          category: ExpenseCategory.LABOR_WAGES,
          amount: 1800,
          quantity: 3,
          unit: "workers",
          expenseDate: daysAgo(2),
          paymentMode: "Cash",
          notes: "Morning spawn mixing & mist room cleaning",
          recordedBy: "Abinash Swain",
        },
        {
          title: "Delivery Fuel & Chilled Ice Crates",
          category: ExpenseCategory.TRANSPORT_DELIVERY,
          amount: 740,
          quantity: 7,
          unit: "L",
          expenseDate: daysAgo(5),
          paymentMode: "UPI",
          notes: "Bhubaneswar morning HORECA dispatch route",
          recordedBy: "Abinash Swain",
        },
        {
          title: "Grow Room Fogger & Cooling Electricity",
          category: ExpenseCategory.ELECTRICITY_WATER,
          amount: 2650,
          quantity: 1,
          unit: "bill",
          expenseDate: daysAgo(12),
          paymentMode: "Bank Transfer",
          notes: "Monthly farm power & RO humidifier unit",
          recordedBy: "Abinash Swain",
        },
      ],
    });
  }

  console.log("ShroomBari seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
