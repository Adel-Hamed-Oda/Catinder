import { Link } from 'react-router-dom';

export default function MatchModal({ matchedCat, onClose }) {
  if (!matchedCat) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-emoji">😻</div>
        <h2>It&apos;s a Purr-fect Match!</h2>
        <p>
          You and <strong>{matchedCat.name}</strong> both purred at each other!
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Keep Swiping
          </button>
          <Link to="/matches" className="btn btn-primary" onClick={onClose}>
            View Matches ❤️
          </Link>
        </div>
      </div>
    </div>
  );
}
