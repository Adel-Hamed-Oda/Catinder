const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { UPLOADS_DIR } = require("../middleware/upload");
const User = require("../models/User");
const Cat = require("../models/Cat");
const Swipe = require("../models/Swipe");
const Match = require("../models/Match");

const SEED_IMAGES_DIR = path.join(__dirname, "images");
const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
]);

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getSeedImageFiles() {
  if (!fs.existsSync(SEED_IMAGES_DIR)) return [];
  return fs
    .readdirSync(SEED_IMAGES_DIR)
    .filter((file) => IMAGE_EXTENSIONS.has(path.extname(file).toLowerCase()));
}

function copyRandomSeedImageForCat(seedImageFiles, index, catName) {
  if (seedImageFiles.length === 0) return "";
  const chosenFile = seedImageFiles[index % seedImageFiles.length];
  const ext = path.extname(chosenFile).toLowerCase() || ".jpg";
  const slug = catName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const destFilename = `seed-${slug}-${Date.now()}-${index}${ext}`;

  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  fs.copyFileSync(
    path.join(SEED_IMAGES_DIR, chosenFile),
    path.join(UPLOADS_DIR, destFilename),
  );

  return `/uploads/${destFilename}`;
}

function clearUploadedImages() {
  if (!fs.existsSync(UPLOADS_DIR)) return;
  for (const file of fs.readdirSync(UPLOADS_DIR)) {
    const filePath = path.join(UPLOADS_DIR, file);
    if (fs.statSync(filePath).isFile()) {
      fs.unlinkSync(filePath);
    }
  }
}

const DEMO_CATS = [
  {
    username: "jamie",
    name: "Sir Whiskers",
    gender: "Male",
    species: "House Cat",
    age: 3,
    domestication: "Domesticated (Indoor)",
    vibe: "giga-cat",
    lookingFor: "Partner in Crime",
    expenditure: 120,
    bio: "Will knock your water glass off the table at 3 AM and stare directly into your soul.",
  },
  {
    username: "jamie",
    name: "Lady Marmalade",
    gender: "Female",
    species: "House Cat",
    age: 2,
    domestication: "Domesticated (Indoor)",
    vibe: "housecat",
    lookingFor: "yearning for yarn",
    expenditure: 90,
    bio: "Sir Whiskers is my chaotic roommate. I prefer sunny windowsills and polite company.",
  },
  {
    username: "sam",
    name: "Princess Toe-Beans",
    gender: "Female",
    species: "House Cat",
    age: 2,
    domestication: "Domesticated (Indoor)",
    vibe: "salmon baby",
    lookingFor: "Someone with Extra Tuna",
    expenditure: 480,
    bio: "Looking for someone who respects my 18-hour nap schedule and serves wet food on time.",
  },
  {
    username: "maya",
    name: "Chairman Meow",
    gender: "Male",
    species: "House Cat",
    age: 5,
    domestication: "Domesticated (Indoor/Outdoor)",
    vibe: "smelly and fat podcast bro",
    lookingFor: "Nap Buddy",
    expenditure: 60,
    bio: "Has 4 microphones on the scratching post and strong opinions on catnip economics.",
  },
  {
    username: "devon",
    name: "Big Floppa",
    gender: "Male",
    species: "Caracal",
    age: 4,
    domestication: "Wild",
    vibe: "fur(and)tuna hunter",
    lookingFor: "Playdates & Zoomies",
    expenditure: 650,
    bio: "My ear tufts have their own zip code. Swipe right if you appreciate dramatic hissing.",
  },
  {
    username: "alex",
    name: "Mittens",
    gender: "Female",
    species: "House Cat",
    age: 1,
    domestication: "Semi-Feral (Streetwise)",
    vibe: "fluffy-digger",
    lookingFor: "laptop owner",
    expenditure: 350,
    bio: "Only swipe right if your human leaves a warm MacBook open on the desk all day.",
  },
  {
    username: "riley",
    name: "Duchess Frostpaw",
    gender: "Female",
    species: "Snow Leopard",
    age: 6,
    domestication: "Wild",
    vibe: "tuna wife",
    lookingFor: "Purr-fect Soulmate",
    expenditure: 950,
    bio: "Professional tail-biter and mountain climber. My tail doubles as a heated winter scarf.",
  },
  {
    username: "taylor",
    name: "Lord Chonk",
    gender: "Male",
    species: "Pallas's Cat",
    age: 7,
    domestication: "Wild",
    vibe: "purredditor",
    lookingFor: '"le box"',
    expenditure: 20,
    bio: "The body is round. Spends 14 hours a day moderating r/chonkers from my cave.",
  },
  {
    username: "jordan",
    name: "Biscuit",
    gender: "Female",
    species: "House Cat",
    age: 4,
    domestication: "Domesticated (Indoor)",
    vibe: "housecat",
    lookingFor: "enjoying catnip together",
    expenditure: 150,
    bio: "Certified blanket kneader. Will purr like a diesel engine if you scratch my chin.",
  },
];

async function runSeed() {
  const shouldReset =
    process.argv.includes("--reset") || process.argv.includes("--reseed");

  try {
    await connectDB();

    if (shouldReset) {
      await Promise.all([
        Match.deleteMany({}),
        Swipe.deleteMany({}),
        Cat.deleteMany({}),
        User.deleteMany({}),
      ]);
      clearUploadedImages();
      console.log(
        "Cleared all existing Users, Cats, Swipes, Matches, and uploaded images.",
      );
    }

    const shuffledSeedImages = shuffle(getSeedImageFiles());
    const passwordHash = await bcrypt.hash("catnip123", 10);
    const seededCats = [];

    for (let i = 0; i < DEMO_CATS.length; i += 1) {
      const demo = DEMO_CATS[i];
      const user = await User.findOneAndUpdate(
        { username: demo.username },
        { $setOnInsert: { username: demo.username, passwordHash } },
        { upsert: true, returnDocument: "after" },
      );

      const existingCat = await Cat.findOne({
        owner: user._id,
        name: demo.name,
      });

      // Keep an existing seeded photo on plain `npm run seed`, or copy a random seed image
      const imageUrl =
        existingCat?.imageUrl ||
        copyRandomSeedImageForCat(shuffledSeedImages, i, demo.name);

      const cat = await Cat.findOneAndUpdate(
        { owner: user._id, name: demo.name },
        {
          owner: user._id,
          name: demo.name,
          gender: demo.gender,
          species: demo.species,
          age: demo.age,
          domestication: demo.domestication,
          vibe: demo.vibe,
          lookingFor: demo.lookingFor,
          expenditure: demo.expenditure,
          bio: demo.bio,
          imageUrl,
        },
        { upsert: true, returnDocument: "after", runValidators: true },
      );

      seededCats.push(cat);
    }

    const sirWhiskers = seededCats.find((c) => c.name === "Sir Whiskers");
    const princessToeBeans = seededCats.find(
      (c) => c.name === "Princess Toe-Beans",
    );
    if (sirWhiskers && princessToeBeans) {
      await Swipe.findOneAndUpdate(
        { fromCat: sirWhiskers._id, toCat: princessToeBeans._id },
        { direction: "like" },
        { upsert: true },
      );
      await Swipe.findOneAndUpdate(
        { fromCat: princessToeBeans._id, toCat: sirWhiskers._id },
        { direction: "like" },
        { upsert: true },
      );
      const pairKey = [
        sirWhiskers._id.toString(),
        princessToeBeans._id.toString(),
      ]
        .sort()
        .join("_");
      await Match.findOneAndUpdate(
        { pairKey },
        {
          $setOnInsert: {
            cats: [sirWhiskers._id, princessToeBeans._id],
            pairKey,
          },
        },
        { upsert: true },
      );
    }

    const demoCatIds = seededCats.map((c) => c._id);
    const otherCats = await Cat.find({ _id: { $nin: demoCatIds } });

    for (const userCat of otherCats) {
      const compatibleDemos = seededCats
        .filter(
          (demoCat) =>
            demoCat.gender !== userCat.gender &&
            !demoCat.owner.equals(userCat.owner),
        )
        .slice(0, 2);

      for (const friendlyDemo of compatibleDemos) {
        await Swipe.findOneAndUpdate(
          { fromCat: friendlyDemo._id, toCat: userCat._id },
          { direction: "like" },
          { upsert: true },
        );
      }
    }

    console.log(
      `${shouldReset ? "Reseeded" : "Seeded"} ${seededCats.length} demo cats using ${shuffledSeedImages.length} seed image(s)! (Demo login password: "catnip123")`,
    );
  } catch (err) {
    console.error("Seed failed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
