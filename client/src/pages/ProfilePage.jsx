import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CatCard from '../components/CatCard';
import { useAuth } from '../context/useAuth';

export default function ProfilePage() {
  const { myCat, saveMyCat } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => ({
    name: myCat?.name || '',
    age: myCat?.age ?? '',
    vibe: myCat?.vibe || '',
    bio: myCat?.bio || '',
    imageUrl: myCat?.imageUrl || '',
  }));
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    setSaving(true);

    try {
      const hadCat = Boolean(myCat);
      await saveMyCat({
        ...form,
        age: Number(form.age),
      });
      if (!hadCat) {
        navigate('/');
      } else {
        setStatus('Cat profile saved! 🐾');
      }
    } catch (err) {
      setError(err.message || 'Failed to save cat profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel">
      <h1>{myCat ? 'Edit Your Cat 🐱' : 'Create Your Cat Profile 🐱'}</h1>
      <p className="subtitle">Show off your cat&apos;s best angle to the friend group.</p>

      {error && <p className="alert-error">{error}</p>}
      {status && <p className="alert-success">{status}</p>}

      <form onSubmit={handleSubmit} className="form-stack">
        <label>
          Cat Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Sir Whiskers"
            required
          />
        </label>

        <label>
          Age (years)
          <input
            name="age"
            type="number"
            min="0"
            max="35"
            value={form.age}
            onChange={handleChange}
            placeholder="3"
            required
          />
        </label>

        <label>
          Vibe / Breed
          <input
            name="vibe"
            value={form.vibe}
            onChange={handleChange}
            placeholder="Single Orange Braincell"
          />
        </label>

        <label>
          Photo URL
          <input
            name="imageUrl"
            type="url"
            value={form.imageUrl}
            onChange={handleChange}
            placeholder="https://example.com/my-cat.jpg"
            required
          />
        </label>

        <label>
          Bio
          <textarea
            name="bio"
            rows="3"
            maxLength="250"
            value={form.bio}
            onChange={handleChange}
            placeholder="Will knock your water glass off the table at 3 AM."
          />
        </label>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save Cat Profile'}
        </button>
      </form>

      <div className="preview-section">
        <h3 className="preview-title">Live Card Preview</h3>
        <CatCard cat={form} />
      </div>
    </section>
  );
}
