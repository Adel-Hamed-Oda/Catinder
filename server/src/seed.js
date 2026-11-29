require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Cat = require('./models/Cat');
const Swipe = require('./models/Swipe');
const Match = require('./models/Match');

const DEMO_CATS = [
  {
    username: 'jamie',
    name: 'Sir Whiskers',
    gender: 'Male',
    species: 'House Cat',
    age: 3,
    domestication: 'Domesticated (Indoor)',
    vibe: 'giga-cat',
    lookingFor: 'Partner in Crime',
    bio: 'Will knock your water glass off the table at 3 AM and stare directly into your soul.',
  },
  {
    username: 'jamie',
    name: 'Lady Marmalade',
    gender: 'Female',
    species: 'House Cat',
    age: 2,
    domestication: 'Domesticated (Indoor)',
    vibe: 'housecat',
    lookingFor: 'yearning for yarn',
    bio: 'Sir Whiskers is my chaotic roommate. I prefer sunny windowsills and polite company.',
  },
  {
    username: 'sam',
    name: 'Princess Toe-Beans',
    gender: 'Female',
    species: 'House Cat',
    age: 2,
    domestication: 'Domesticated (Indoor)',
    vibe: 'salmon baby',
    lookingFor: 'Someone with Extra Tuna',
    bio: 'Looking for someone who respects my 18-hour nap schedule and serves wet food on time.',
  },
  {
    username: 'maya',
    name: 'Chairman Meow',
    gender: 'Male',
    species: 'House Cat',
    age: 5,
    domestication: 'Domesticated (Indoor/Outdoor)',
    vibe: 'smelly and fat podcast bro',
    lookingFor: 'Nap Buddy',
    bio: 'Has 4 microphones on the scratching post and strong opinions on catnip economics.',
  },
  {
    username: 'devon',
    name: 'Big Floppa',
    gender: 'Male',
    species: 'Caracal',
    age: 4,
    domestication: 'Wild',
    vibe: 'fur(and)tuna hunter',
    lookingFor: 'Playdates & Zoomies',
    bio: 'My ear tufts have their own zip code. Swipe right if you appreciate dramatic hissing.',
  },
  {
    username: 'alex',
    name: 'Mittens',
    gender: 'Female',
    species: 'House Cat',
    age: 1,
    domestication: 'Semi-Feral (Streetwise)',
    vibe: 'fluffy-digger',
    lookingFor: 'laptop owner',
    bio: 'Only swipe right if your human leaves a warm MacBook open on the desk all day.',
  },
  {
    username: 'riley',
    name: 'Duchess Frostpaw',
    gender: 'Female',
    species: 'Snow Leopard',
    age: 6,
    domestication: 'Wild',
    vibe: 'tuna wife',
    lookingFor: 'Purr-fect Soulmate',
    bio: 'Professional tail-biter and mountain climber. My tail doubles as a heated winter scarf.',
  },
  {
    username: 'taylor',
    name: 'Lord Chonk',
    gender: 'Male',
    species: "Pallas's Cat",
    age: 7,
    domestication: 'Wild',
    vibe: 'purredditor',
    lookingFor: '"le box"',
    bio: 'The body is round. Spends 14 hours a day moderating r/chonkers from my cave.',
  },
  {
    username: 'jordan',
    name: 'Biscuit',
    gender: 'Female',
    species: 'House Cat',
    age: 4,
    domestication: 'Domesticated (Indoor)',
    vibe: 'housecat',
    lookingFor: 'enjoying catnip together',
    bio: 'Certified blanket kneader. Will purr like a diesel engine if you scratch my chin.',
  },
];

async function runSeed() {
  const shouldReset =
    process.argv.includes('--reset') || process.argv.includes('--reseed');

  try {
    await connectDB();

    if (shouldReset) {
      await Promise.all([
        Match.deleteMany({}),
        Swipe.deleteMany({}),
        Cat.deleteMany({}),
        User.deleteMany({}),
      ]);
      console.log('Cleared all existing Users, Cats, Swipes, and Matches.');
    }

    const passwordHash = await bcrypt.hash('catnip123', 10);
    const seededCats = [];

    for (const demo of DEMO_CATS) {
      const user = await User.findOneAndUpdate(
        { username: demo.username },
        { $setOnInsert: { username: demo.username, passwordHash } },
        { upsert: true, returnDocument: 'after' }
      );

      // Upsert by (owner + name) so an owner like @jamie can own multiple seeded cats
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
          bio: demo.bio,
          imageUrl: '',
        },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );

      seededCats.push(cat);
    }

    // Seed a sample mutual match between Sir Whiskers (@jamie, Male) & Princess Toe-Beans (@sam, Female)
    const sirWhiskers = seededCats.find((c) => c.name === 'Sir Whiskers');
    const princessToeBeans = seededCats.find(
      (c) => c.name === 'Princess Toe-Beans'
    );
    if (sirWhiskers && princessToeBeans) {
      await Swipe.findOneAndUpdate(
        { fromCat: sirWhiskers._id, toCat: princessToeBeans._id },
        { direction: 'like' },
        { upsert: true }
      );
      await Swipe.findOneAndUpdate(
        { fromCat: princessToeBeans._id, toCat: sirWhiskers._id },
        { direction: 'like' },
        { upsert: true }
      );
      const pairKey = [
        sirWhiskers._id.toString(),
        princessToeBeans._id.toString(),
      ]
        .sort()
        .join('_');
      await Match.findOneAndUpdate(
        { pairKey },
        {
          $setOnInsert: {
            cats: [sirWhiskers._id, princessToeBeans._id],
            pairKey,
          },
        },
        { upsert: true }
      );
    }

    // Have up to 2 opposite-gender demo cats from DIFFERENT owners pre-like non-demo cats
    const demoCatIds = seededCats.map((c) => c._id);
    const otherCats = await Cat.find({ _id: { $nin: demoCatIds } });

    for (const userCat of otherCats) {
      const compatibleDemos = seededCats
        .filter(
          (demoCat) =>
            demoCat.gender !== userCat.gender &&
            !demoCat.owner.equals(userCat.owner)
        )
        .slice(0, 2);

      for (const friendlyDemo of compatibleDemos) {
        await Swipe.findOneAndUpdate(
          { fromCat: friendlyDemo._id, toCat: userCat._id },
          { direction: 'like' },
          { upsert: true }
        );
      }
    }

    console.log(
      `${shouldReset ? 'Reseeded' : 'Seeded'} ${seededCats.length} demo cats! (Demo login password: "catnip123")`
    );
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
