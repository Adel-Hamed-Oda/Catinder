const mongoose = require('mongoose');

const GENDERS = ['Male', 'Female'];

const SPECIES = [
  'House Cat',
  'Lion',
  'Tiger',
  'Leopard',
  'Cheetah',
  'Snow Leopard',
  'Lynx',
  'Caracal',
  'Serval',
  "Pallas's Cat",
  'Cougar',
  'Jaguar',
];

const DOMESTICATION_TYPES = [
  'Domesticated (Indoor)',
  'Domesticated (Indoor/Outdoor)',
  'Semi-Feral (Streetwise)',
  'Wild',
];

const UNISEX_VIBES = ['chonker', 'meowscles'];

const VIBES_BY_GENDER = {
  Male: [
    'purredditor',
    'smelly and fat podcast bro',
    'tooner',
    'giga-cat',
    'fur(and)tuna hunter',
    ...UNISEX_VIBES,
  ],
  Female: [
    'fluffy-digger',
    'salmon baby',
    'tuna wife',
    'housecat',
    ...UNISEX_VIBES,
  ],
};

const VIBES = Array.from(
  new Set([...VIBES_BY_GENDER.Male, ...VIBES_BY_GENDER.Female])
);

const LOOKING_FOR_OPTIONS = [
  'Nap Buddy',
  'Playdates & Zoomies',
  'Purr-fect Soulmate',
  'Partner in Crime',
  'Someone with Extra Tuna',
  'yearning for yarn',
  'enjoying catnip together',
  'laptop owner',
  '"le box"',
];

const catSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
    },
    gender: {
      type: String,
      required: true,
      enum: GENDERS,
    },
    species: {
      type: String,
      required: true,
      enum: SPECIES,
    },
    age: {
      type: Number,
      required: true,
      min: 0,
      max: 25,
    },
    domestication: {
      type: String,
      required: true,
      enum: DOMESTICATION_TYPES,
    },
    vibe: {
      type: String,
      required: true,
      enum: VIBES,
    },
    lookingFor: {
      type: String,
      required: true,
      enum: LOOKING_FOR_OPTIONS,
    },
    expenditure: {
      type: Number,
      required: true,
      min: 0,
      max: 1000,
      default: 50,
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    // Optional for now — reserved for future image uploads
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

const Cat = mongoose.model('Cat', catSchema);

Cat.GENDERS = GENDERS;
Cat.SPECIES = SPECIES;
Cat.DOMESTICATION_TYPES = DOMESTICATION_TYPES;
Cat.VIBES_BY_GENDER = VIBES_BY_GENDER;
Cat.VIBES = VIBES;
Cat.LOOKING_FOR_OPTIONS = LOOKING_FOR_OPTIONS;

module.exports = Cat;
