import { useEffect, useState } from 'react';
import { isFavorite, toggleFavorite } from '../lib/favorites.js';

// Star toggle for one visualizer (Phase 21). Props: { moduleKey }
// — the App.jsx nav key of the visualizer. The button owns all
// storage through lib/favorites.js; the visualizer only passes its
// key. Filled gold star when favorited, outline star otherwise.
// After every toggle it dispatches a 'dsa-favorites-changed'
// event so App's nav filter (which keeps its own copy of the
// list) refreshes without a reload. Placed inside the
// visualizer's <h2>, right after the title.
export default function FavoriteButton({ moduleKey }) {
  const [fav, setFav] = useState(() => isFavorite(moduleKey));

  useEffect(() => {
    setFav(isFavorite(moduleKey));
  }, [moduleKey]);

  function handleClick() {
    const next = toggleFavorite(moduleKey);
    setFav(next);
    try {
      window.dispatchEvent(new CustomEvent('dsa-favorites-changed'));
    } catch {
      // No window (SSR) — the button state already updated.
    }
  }

  return (
    <button
      type="button"
      className="favorite-btn"
      aria-pressed={fav}
      aria-label={fav ? 'Remove from favorites' : 'Add to favorites'}
      title={fav ? 'Remove from favorites' : 'Add to favorites'}
      onClick={handleClick}
    >
      {fav ? '★' : '☆'}
    </button>
  );
}
