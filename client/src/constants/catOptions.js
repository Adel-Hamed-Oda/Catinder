export const GENDER_OPTIONS = ['Male', 'Female'];

export const SPECIES_OPTIONS = [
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

export const DOMESTICATION_OPTIONS = [
  'Domesticated (Indoor)',
  'Domesticated (Indoor/Outdoor)',
  'Semi-Feral (Streetwise)',
  'Wild',
];

export const UNISEX_PERSONALITIES = ['chonker', 'meowscles'];

export const PERSONALITIES_BY_GENDER = {
  Male: [
    'purredditor',
    'smelly and fat podcast bro',
    'tooner',
    'giga-cat',
    'fur(and)tuna hunter',
    ...UNISEX_PERSONALITIES,
  ],
  Female: [
    'fluffy-digger',
    'salmon baby',
    'tuna wife',
    'housecat',
    ...UNISEX_PERSONALITIES,
  ],
};

export const LOOKING_FOR_OPTIONS = [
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

export function formatAgeLabel(age, t) {
  const num = Number(age);
  if (Number.isNaN(num) || num <= 0) return t('fields.ageKitten');
  if (num === 1) return t('fields.ageOneYear');
  if (num >= 25) return t('fields.ageMax');
  return t('fields.ageYears', { age: num });
}

export function formatExpenditureLabel(amount, t) {
  const num = Number(amount);
  if (Number.isNaN(num) || num <= 0) return t('fields.spendZero');
  if (num >= 1000) return t('fields.spendMax');
  return t('fields.spendAmount', { amount: num });
}

export function createInitialCatForm(cat = null) {
  return {
    name: cat?.name || '',
    gender: cat?.gender || '',
    species: cat?.species || '',
    age: cat?.age !== undefined && cat?.age !== null ? Number(cat.age) : 2,
    domestication: cat?.domestication || '',
    vibe: cat?.vibe || '',
    lookingFor: cat?.lookingFor || '',
    expenditure:
      cat?.expenditure !== undefined && cat?.expenditure !== null
        ? Number(cat.expenditure)
        : 50,
    bio: cat?.bio || '',
    imageUrl: cat?.imageUrl || '',
  };
}
