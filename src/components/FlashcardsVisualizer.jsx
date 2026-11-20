import { useState } from 'react';
import { LECTURE_DATA } from '../data/lectureData.js';

// Flashcards (Phase 17, Track C) — flip through the lecture slides
// as flash cards. One deck per lecture module; each deck is that
// module's slides in order (or shuffled). Front: the slide title
// (+ module name). Back: the slide body + bullets.
//
// "Know it" removes the card from the deck; "Still learning"
// re-queues it at the end. Session-only: nothing is written to
// progress.js or Firestore, and there is no streak effect. No
// CopyTraceButton and no Complexity card — neither applies here.

// Fisher-Yates shuffle of a copy (same helper as QuizVisualizer).
function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const MODULE_KEYS = Object.keys(LECTURE_DATA);

export default function FlashcardsVisualizer() {
  const [moduleKey, setModuleKey] = useState(MODULE_KEYS[0]);
  const [shuffle, setShuffle] = useState(false);
  // remaining: the cards still in the deck, in play order. known:
  // how many have been marked "Know it" this deck. total: the
  // deck size when it was dealt.
  const [remaining, setRemaining] = useState(() =>
    (LECTURE_DATA[MODULE_KEYS[0]]?.slides || []).map((s, i) => ({
      ...s,
      deckIndex: i,
    })),
  );
  const [known, setKnown] = useState(0);
  const [total, setTotal] = useState(
    () => (LECTURE_DATA[MODULE_KEYS[0]]?.slides || []).length,
  );
  const [flipped, setFlipped] = useState(false);

  function deal(key, doShuffle) {
    const slides = (LECTURE_DATA[key]?.slides || []).map((s, i) => ({
      ...s,
      deckIndex: i,
    }));
    setRemaining(doShuffle ? shuffled(slides) : slides);
    setKnown(0);
    setTotal(slides.length);
    setFlipped(false);
  }

  function selectDeck(key) {
    setModuleKey(key);
    deal(key, shuffle);
  }

  function toggleShuffle(checked) {
    setShuffle(checked);
    // Re-deal the current deck in the new order.
    deal(moduleKey, checked);
  }

  function markKnown() {
    setRemaining((prev) => prev.slice(1));
    setKnown((k) => k + 1);
    setFlipped(false);
  }

  function markStillLearning() {
    setRemaining((prev) =>
      prev.length <= 1 ? prev : [...prev.slice(1), prev[0]],
    );
    setFlipped(false);
  }

  const moduleTitle = LECTURE_DATA[moduleKey]?.title || moduleKey;
  const current = remaining[0] || null;
  const done = total > 0 && remaining.length === 0;

  return (
    <section className="visualizer quiz flashcards">
      <h2>Flashcards</h2>

      <p className="note">
        Flip through the lecture slides as flash cards. &ldquo;Know
        it&rdquo; takes a card out of the deck; &ldquo;Still
        learning&rdquo; puts it back at the end. Nothing here is
        saved — it is practice for this session only.
      </p>

      <div className="input-row">
        <label>
          Deck:
          <select
            value={moduleKey}
            onChange={(e) => selectDeck(e.target.value)}
            aria-label="Flashcard deck"
          >
            {MODULE_KEYS.map((key) => (
              <option key={key} value={key}>
                {LECTURE_DATA[key]?.title || key}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={shuffle}
            onChange={(e) => toggleShuffle(e.target.checked)}
          />{' '}
          Shuffle
        </label>
      </div>

      <p className="quiz-progress">
        {moduleTitle} — known {known} / {total}
        {remaining.length > 0 && ` · ${remaining.length} left in deck`}
      </p>

      {done ? (
        <div className="quiz-card">
          <p>
            <strong>Deck complete!</strong> You marked all {total}{' '}
            {total === 1 ? 'card' : 'cards'} in the {moduleTitle} deck
            as known.
          </p>
          <button
            type="button"
            className="primary"
            onClick={() => deal(moduleKey, shuffle)}
          >
            Restart deck
          </button>
        </div>
      ) : current ? (
        <div className="quiz-card">
          <p className="quiz-progress">
            Card {total - remaining.length + 1} of {total} — {moduleTitle}
          </p>
          {!flipped ? (
            <>
              <p className="quiz-question">{current.title}</p>
              <p className="quiz-explanation">
                Tap Flip to see the answer.
              </p>
            </>
          ) : (
            <>
              <p className="quiz-question">{current.title}</p>
              <p className="quiz-explanation">{current.body}</p>
              {current.bullets && current.bullets.length > 0 && (
                <ul className="help-list">
                  {current.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </>
          )}
          <div className="input-row">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-pressed={flipped}
            >
              {flipped ? 'Show front' : 'Flip'}
            </button>
            {flipped && (
              <>
                <button
                  type="button"
                  className="primary"
                  onClick={markKnown}
                >
                  Know it
                </button>
                <button type="button" onClick={markStillLearning}>
                  Still learning
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <p className="note">This deck has no slides yet.</p>
      )}
    </section>
  );
}
