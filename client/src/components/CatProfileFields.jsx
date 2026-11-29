import {
  DOMESTICATION_OPTIONS,
  GENDER_OPTIONS,
  LOOKING_FOR_OPTIONS,
  PERSONALITIES_BY_GENDER,
  SPECIES_OPTIONS,
  formatAgeLabel,
  formatExpenditureLabel,
} from '../constants/catOptions';
import { useLanguage } from '../i18n/useLanguage';
import CatPhotoPicker from './CatPhotoPicker';

export default function CatProfileFields({
  form,
  onChange,
  onSelectPhoto,
  onRemovePhoto,
}) {
  const { t } = useLanguage();
  const personalityOptions = PERSONALITIES_BY_GENDER[form.gender] || [];

  return (
    <>
      {onSelectPhoto && onRemovePhoto && (
        <CatPhotoPicker
          imageUrl={form.imageUrl}
          onSelectFile={onSelectPhoto}
          onRemovePhoto={onRemovePhoto}
        />
      )}

      <label>
        {t('fields.catName')}
        <input
          name="name"
          value={form.name}
          onChange={onChange}
          placeholder={t('fields.catNamePlaceholder')}
          required
        />
      </label>

      <div className="form-grid-2">
        <label>
          {t('fields.gender')}
          <select name="gender" value={form.gender} onChange={onChange} required>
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

        <label>
          {t('fields.species')}
          <select name="species" value={form.species} onChange={onChange} required>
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
      </div>

      <div className="age-slider-group">
        <div className="age-slider-header">
          <span>{t('fields.age')}</span>
          <span className="age-value-pill">{formatAgeLabel(form.age, t)}</span>
        </div>
        <input
          name="age"
          type="range"
          min="0"
          max="25"
          step="1"
          value={form.age}
          onChange={onChange}
          className="age-slider"
        />
        <div className="age-slider-scale">
          <span>{t('fields.scaleMin')}</span>
          <span>{t('fields.scaleMid')}</span>
          <span>{t('fields.scaleMax')}</span>
        </div>
      </div>

      <div className="form-grid-2">
        <label>
          {t('fields.domestication')}
          <select
            name="domestication"
            value={form.domestication}
            onChange={onChange}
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

        <label>
          {t('fields.personality')}
          <select
            name="vibe"
            value={form.vibe}
            onChange={onChange}
            disabled={!form.gender}
            required
          >
            <option value="" disabled>
              {form.gender
                ? t('fields.selectPersonality')
                : t('fields.pickGenderFirst')}
            </option>
            {personalityOptions.map((option) => (
              <option key={option} value={option}>
                {t(`options.vibe.${option}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        {t('fields.lookingFor')}
        <select
          name="lookingFor"
          value={form.lookingFor}
          onChange={onChange}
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

      <div className="age-slider-group">
        <div className="age-slider-header">
          <span>{t('fields.expenditure')}</span>
          <span className="age-value-pill">
            {formatExpenditureLabel(form.expenditure, t)}
          </span>
        </div>
        <input
          name="expenditure"
          type="range"
          min="0"
          max="1000"
          step="10"
          value={form.expenditure}
          onChange={onChange}
          className="age-slider"
        />
        <div className="age-slider-scale">
          <span>{t('fields.spendScaleMin')}</span>
          <span>{t('fields.spendScaleMid')}</span>
          <span>{t('fields.spendScaleMax')}</span>
        </div>
      </div>

      <label>
        {t('fields.bio')}
        <textarea
          name="bio"
          rows="3"
          maxLength="250"
          value={form.bio}
          onChange={onChange}
          placeholder={t('fields.bioPlaceholder')}
        />
      </label>
    </>
  );
}
