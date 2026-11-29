const Cat = require('../models/Cat');

function validateAndParseCatPayload(body = {}) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const gender = typeof body.gender === 'string' ? body.gender.trim() : '';
  const species = typeof body.species === 'string' ? body.species.trim() : '';
  const age = Number(body.age);
  const domestication =
    typeof body.domestication === 'string' ? body.domestication.trim() : '';
  const vibe = typeof body.vibe === 'string' ? body.vibe.trim() : '';
  const lookingFor =
    typeof body.lookingFor === 'string' ? body.lookingFor.trim() : '';
  const expenditure =
    body.expenditure === undefined || body.expenditure === ''
      ? 50
      : Number(body.expenditure);
  const bio = typeof body.bio === 'string' ? body.bio.trim() : '';
  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : '';

  if (!name) {
    return { error: 'Your cat needs a name!' };
  }
  if (!Cat.GENDERS.includes(gender)) {
    return { error: 'Please select Male or Female.' };
  }
  if (!Cat.SPECIES.includes(species)) {
    return { error: 'Please select a valid species from the dropdown.' };
  }
  if (
    body.age === '' ||
    body.age === null ||
    body.age === undefined ||
    Number.isNaN(age) ||
    age < 0 ||
    age > 25
  ) {
    return { error: 'Please pick a valid age using the slider (0 to 25).' };
  }
  if (!Cat.DOMESTICATION_TYPES.includes(domestication)) {
    return { error: 'Please select whether the cat is wild or domesticated.' };
  }

  const allowedVibes = Cat.VIBES_BY_GENDER[gender] || [];
  if (!allowedVibes.includes(vibe)) {
    return {
      error: `Please select a valid ${gender.toLowerCase()} personality from the dropdown.`,
    };
  }

  if (!Cat.LOOKING_FOR_OPTIONS.includes(lookingFor)) {
    return { error: 'Please select what your cat is looking for.' };
  }

  if (Number.isNaN(expenditure) || expenditure < 0 || expenditure > 1000) {
    return {
      error: 'Please select a valid cat spenditure amount ($0 to $1,000).',
    };
  }

  if (
    imageUrl &&
    !/^\/uploads\/[a-zA-Z0-9._-]+$/.test(imageUrl) &&
    !/^https?:\/\/.+/i.test(imageUrl)
  ) {
    return { error: 'Invalid photo URL.' };
  }

  return {
    value: {
      name,
      gender,
      species,
      age,
      domestication,
      vibe,
      lookingFor,
      expenditure,
      bio,
      imageUrl,
    },
  };
}

module.exports = { validateAndParseCatPayload };
