import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'react-toastify';
import {
  DOMESTICATION_OPTIONS,
  GENDER_OPTIONS,
  LOOKING_FOR_OPTIONS,
  PERSONALITIES_BY_GENDER,
  SPECIES_OPTIONS,
  createInitialCatForm,
  formatAgeLabel,
  formatExpenditureLabel,
} from '../constants/catOptions';
import { useLanguage } from '../i18n/useLanguage';
import CatPhotoPicker from './CatPhotoPicker';

const CAT_STEP_KEYS = [
  'name',
  'gender',
  'age',
  'species',
  'domestication',
  'vibe',
  'lookingFor',
  'expenditure',
  'bio',
  'photo',
];

export default function CatCreationWizard({
  includeAccountStep = true,
  submitting = false,
  onComplete,
}) {
  const { t } = useLanguage();
  const stepKeys = includeAccountStep ? [...CAT_STEP_KEYS, 'account'] : CAT_STEP_KEYS;

  const [stepIndex, setStepIndex] = useState(0);
  const [catForm, setCatForm] = useState(() => createInitialCatForm());
  const [imageFile, setImageFile] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const currentKey = stepKeys[stepIndex];
  const totalSteps = stepKeys.length;
  const isLastStep = stepIndex === totalSteps - 1;
  const progressPercent = Math.round(((stepIndex + 1) / totalSteps) * 100);

  const personalityOptions = PERSONALITIES_BY_GENDER[catForm.gender] || [];

  function handleCatChange(e) {
    const { name, value } = e.target;

    setCatForm((prev) => {
      if (name === 'gender') {
        const allowedForGender = PERSONALITIES_BY_GENDER[value] || [];
        const keepVibe = allowedForGender.includes(prev.vibe) ? prev.vibe : '';
        return { ...prev, gender: value, vibe: keepVibe };
      }
      if (name === 'age' || name === 'expenditure') {
        return { ...prev, [name]: Number(value) };
      }
      return { ...prev, [name]: value };
    });
  }

  function handleSelectPhoto(file, previewUrl) {
    setImageFile(file);
    setCatForm((prev) => ({ ...prev, imageUrl: previewUrl }));
  }

  function handleRemovePhoto() {
    setImageFile(null);
    setCatForm((prev) => ({ ...prev, imageUrl: '' }));
  }

  function validateCurrentStep() {
    switch (currentKey) {
      case 'name':
        if (!catForm.name.trim()) {
          toast.error(t('wizard.errors.nameRequired'));
          return false;
        }
        return true;
      case 'gender':
        if (!GENDER_OPTIONS.includes(catForm.gender)) {
          toast.error(t('wizard.errors.genderRequired'));
          return false;
        }
        return true;
      case 'age':
      case 'expenditure':
      case 'bio':
      case 'photo':
        return true;
      case 'species':
        if (!catForm.species) {
          toast.error(t('wizard.errors.speciesRequired'));
          return false;
        }
        return true;
      case 'domestication':
        if (!catForm.domestication) {
          toast.error(t('wizard.errors.domesticationRequired'));
          return false;
        }
        return true;
      case 'vibe':
        if (!personalityOptions.includes(catForm.vibe)) {
          toast.error(t('wizard.errors.vibeRequired'));
          return false;
        }
        return true;
      case 'lookingFor':
        if (!catForm.lookingFor) {
          toast.error(t('wizard.errors.lookingForRequired'));
          return false;
        }
        return true;
      case 'account':
        if (username.trim().length < 2 || username.trim().length > 30) {
          toast.error(t('wizard.errors.usernameLength'));
          return false;
        }
        if (password.length < 4) {
          toast.error(t('wizard.errors.passwordLength'));
          return false;
        }
        if (password !== confirmPassword) {
          toast.error(t('wizard.errors.passwordMismatch'));
          return false;
        }
        return true;
      default:
        return true;
    }
  }

  async function handleSubmitStep(e) {
    e.preventDefault();
    if (!validateCurrentStep()) return;

    if (!isLastStep) {
      setStepIndex((idx) => idx + 1);
      return;
    }

    await onComplete({
      username: username.trim(),
      password,
      imageFile,
      cat: {
        name: catForm.name.trim(),
        gender: catForm.gender,
        species: catForm.species,
        age: Number(catForm.age),
        domestication: catForm.domestication,
        vibe: catForm.vibe,
        lookingFor: catForm.lookingFor,
        expenditure: Number(catForm.expenditure),
        bio: catForm.bio,
      },
    });
  }

  return (
    <div className="wizard">
      <div className="wizard-progress">
        <div className="wizard-progress-header">
          <span>
            {t('wizard.pageOf', { current: stepIndex + 1, total: totalSteps })}
          </span>
          <span>{t('wizard.percent', { percent: progressPercent })}</span>
        </div>
        <div
          className="wizard-progress-track"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="wizard-progress-fill"
            style={{ width: `${progressPercent}%` }}
          >
            <span className="wizard-progress-thumb" />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmitStep} className="form-stack">
        <div key={currentKey} className="wizard-step-card">
          <h2 className="wizard-step-title">
            {t(`wizard.steps.${currentKey}.title`)}
          </h2>
          <p className="subtitle">{t(`wizard.steps.${currentKey}.subtitle`)}</p>

          {currentKey === 'name' && (
            <label>
              {t('fields.catName')}
              <input
                name="name"
                value={catForm.name}
                onChange={handleCatChange}
                placeholder={t('fields.catNamePlaceholder')}
                autoFocus
                required
              />
            </label>
          )}

          {currentKey === 'gender' && (
            <label>
              {t('fields.gender')}
              <select
                name="gender"
                value={catForm.gender}
                onChange={handleCatChange}
                autoFocus
                required
              >
                <option value="" disabled>
                  {t('fields.selectGender')}
                </option>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {t(`options.gender.${option}`)}
                  </option>
                ))}
              </select>
            </label>
          )}

          {currentKey === 'age' && (
            <div className="age-slider-group">
              <div className="age-slider-header">
                <span>{t('fields.selectedAge')}</span>
                <span className="age-value-pill">
                  {formatAgeLabel(catForm.age, t)}
                </span>
              </div>
              <input
                name="age"
                type="range"
                min="0"
                max="25"
                step="1"
                value={catForm.age}
                onChange={handleCatChange}
                className="age-slider"
              />
              <div className="age-slider-scale">
                <span>{t('fields.scaleMin')}</span>
                <span>{t('fields.scaleMid')}</span>
                <span>{t('fields.scaleMax')}</span>
              </div>
            </div>
          )}

          {currentKey === 'species' && (
            <label>
              {t('fields.species')}
              <select
                name="species"
                value={catForm.species}
                onChange={handleCatChange}
                autoFocus
                required
              >
                <option value="" disabled>
                  {t('fields.selectSpecies')}
                </option>
                {SPECIES_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {t(`options.species.${option}`)}
                  </option>
                ))}
              </select>
            </label>
          )}

          {currentKey === 'domestication' && (
            <label>
              {t('fields.domestication')}
              <select
                name="domestication"
                value={catForm.domestication}
                onChange={handleCatChange}
                autoFocus
                required
              >
                <option value="" disabled>
                  {t('fields.selectDomestication')}
                </option>
                {DOMESTICATION_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {t(`options.domestication.${option}`)}
                  </option>
                ))}
              </select>
            </label>
          )}

          {currentKey === 'vibe' && (
            <label>
              {t('fields.personalityWithGender', {
                gender: t(`options.gender.${catForm.gender}`),
              })}
              <select
                name="vibe"
                value={catForm.vibe}
                onChange={handleCatChange}
                autoFocus
                required
              >
                <option value="" disabled>
                  {t('fields.selectPersonality')}
                </option>
                {personalityOptions.map((option) => (
                  <option key={option} value={option}>
                    {t(`options.vibe.${option}`)}
                  </option>
                ))}
              </select>
            </label>
          )}

          {currentKey === 'lookingFor' && (
            <label>
              {t('fields.lookingFor')}
              <select
                name="lookingFor"
                value={catForm.lookingFor}
                onChange={handleCatChange}
                autoFocus
                required
              >
                <option value="" disabled>
                  {t('fields.selectLookingFor')}
                </option>
                {LOOKING_FOR_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {t(`options.lookingFor.${option}`)}
                  </option>
                ))}
              </select>
            </label>
          )}

          {currentKey === 'expenditure' && (
            <div className="age-slider-group">
              <div className="age-slider-header">
                <span>{t('fields.expenditure')}</span>
                <span className="age-value-pill">
                  {formatExpenditureLabel(catForm.expenditure, t)}
                </span>
              </div>
              <input
                name="expenditure"
                type="range"
                min="0"
                max="1000"
                step="10"
                value={catForm.expenditure}
                onChange={handleCatChange}
                className="age-slider"
              />
              <div className="age-slider-scale">
                <span>{t('fields.spendScaleMin')}</span>
                <span>{t('fields.spendScaleMid')}</span>
                <span>{t('fields.spendScaleMax')}</span>
              </div>
            </div>
          )}

          {currentKey === 'bio' && (
            <label>
              {t('fields.bioWithCount', { count: catForm.bio.length })}
              <textarea
                name="bio"
                rows="4"
                maxLength="250"
                value={catForm.bio}
                onChange={handleCatChange}
                placeholder={t('fields.bioPlaceholder')}
                autoFocus
              />
            </label>
          )}

          {currentKey === 'photo' && (
            <CatPhotoPicker
              imageUrl={catForm.imageUrl}
              onSelectFile={handleSelectPhoto}
              onRemovePhoto={handleRemovePhoto}
              showPreview
            />
          )}

          {currentKey === 'account' && (
            <div className="form-stack">
              <label>
                {t('auth.username')}
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoFocus
                  required
                />
              </label>

              <label>
                {t('auth.password')}
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('common.passwordMask')}
                  required
                />
              </label>

              <label>
                {t('auth.retypePassword')}
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t('common.passwordMask')}
                  required
                />
              </label>
            </div>
          )}
        </div>

        <div className="wizard-actions">
          {stepIndex > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-with-icon"
              disabled={submitting}
              onClick={() => setStepIndex((idx) => idx - 1)}
            >
              <ArrowLeft size={18} strokeWidth={2.8} aria-hidden="true" />
              <span>{t('wizard.back')}</span>
            </button>
          )}

          <button
            type="submit"
            className="btn btn-primary wizard-next-btn btn-with-icon"
            disabled={submitting}
          >
            {submitting ? (
              <span>{t('common.saving')}</span>
            ) : isLastStep ? (
              <span>
                {includeAccountStep
                  ? t('wizard.signUpSubmit')
                  : t('wizard.createCatSubmit')}
              </span>
            ) : (
              <>
                <span>{t('wizard.next')}</span>
                <ArrowRight size={18} strokeWidth={2.8} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
