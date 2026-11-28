import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import CatCard from '../components/CatCard';

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    apiFetch('/matches')
      .then((data) => {
        if (active) setMatches(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load matches.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="empty-state">Fetching purr-fect matches... ❤️</p>;
  }

  return (
    <section className="panel">
      <h1>Your Matches ❤️</h1>
      {error && <p className="alert-error">{error}</p>}

      {matches.length === 0 ? (
        <p className="subtitle">No mutual purrs yet—keep swiping!</p>
      ) : (
        <div className="matches-stack">
          {matches.map((item) => {
            const cat = item.cat || item;
            return <CatCard key={item._id || cat._id} cat={cat} />;
          })}
        </div>
      )}
    </section>
  );
}
