import { useEffect, useState } from 'react';
import { LECTURE_DATA, LECTURE_MODULES } from '../data/lectureData.js';
import {
  recordLectureSlide,
  appKeyForLectureModule,
} from '../lib/progress.js';

// e-Lecture slides — a short guided lesson per module. Module
// chips across the top, Prev/Next through the slides, progress
// dots and a "Slide X of Y" counter. Slides with tryIt show a
// "Try it live" button that calls onTryIt(module, input) (from
// App) to open that visualizer with the input pre-filled.

const MODULE_LABELS = {
  sorting: 'Sorting',
  stack: 'Stack',
  queue: 'Queue',
  linkedlist: 'Linked List',
  bst: 'BST',
  heap: 'Heap',
  segmenttree: 'Segment Tree',
  hash: 'Hash Table',
  graph: 'Graph',
  pathfinding: 'Pathfinding',
  avl: 'AVL',
  rbt: 'Red-Black',
  trie: 'Trie',
  string: 'String Matching',
  dp: 'DP',
  backtracking: 'Backtracking',
  complexity: 'Complexity',
  search: 'Search',
};

export default function LectureVisualizer({ onTryIt, initialModule }) {
  // `initialModule` (Phase 18, search): an optional starting
  // module — App passes it when a search result is clicked, and
  // the remount key App sets makes it take effect. Invalid values
  // fall back to the first module.
  const [lectureKey, setLectureKey] = useState(
    initialModule && LECTURE_DATA[initialModule]
      ? initialModule
      : LECTURE_MODULES[0],
  );
  const [slideIndex, setSlideIndex] = useState(0);

  const lecture = LECTURE_DATA[lectureKey];
  const slides = lecture.slides;
  const slide = slides[slideIndex];
  const isFirst = slideIndex === 0;
  const isLast = slideIndex >= slides.length - 1;

  // Saved progress: record every slide the user lands on (including
  // the first one, on mount) — the furthest slide seen is kept, and
  // the module completes when the last slide is reached.
  useEffect(() => {
    const appKey = appKeyForLectureModule(lectureKey);
    if (appKey) recordLectureSlide(appKey, slideIndex, slides.length);
  }, [lectureKey, slideIndex, slides.length]);

  function selectLecture(key) {
    setLectureKey(key);
    setSlideIndex(0);
  }

  function goTo(index) {
    if (index >= 0 && index < slides.length) {
      setSlideIndex(index);
    }
  }

  return (
    <section className="visualizer lecture">
      <h2>e-Lectures</h2>
      <p className="note">
        Short guided lessons — read a slide, then try it live in the
        visualizer. {LECTURE_MODULES.length} lectures,{' '}
        {LECTURE_MODULES.reduce(
          (total, key) => total + LECTURE_DATA[key].slides.length,
          0,
        )}{' '}
        slides.
      </p>

      {/* Lecture picker */}
      <div className="algo-picker" role="group" aria-label="Lecture">
        {LECTURE_MODULES.map((key) => (
          <button
            key={key}
            type="button"
            className={lectureKey === key ? 'chip active' : 'chip'}
            onClick={() => selectLecture(key)}
          >
            {MODULE_LABELS[key] ?? key}
          </button>
        ))}
      </div>

      {/* Slide viewer */}
      <div className="lecture-card">
        <p className="quiz-progress">
          {lecture.title} — Slide {slideIndex + 1} of {slides.length}
        </p>
        <h3 className="lecture-slide-title">{slide.title}</h3>
        <p className="lecture-body">{slide.body}</p>
        {slide.bullets && slide.bullets.length > 0 && (
          <ul className="lecture-bullets">
            {slide.bullets.map((bullet, i) => (
              <li key={i}>{bullet}</li>
            ))}
          </ul>
        )}
        {slide.tryIt && (
          <button
            type="button"
            className="primary"
            onClick={() =>
              onTryIt && onTryIt(slide.tryIt.module, slide.tryIt.input)
            }
          >
            Try it live
          </button>
        )}
      </div>

      {/* Prev / dots / Next */}
      <div className="lecture-nav">
        <button
          type="button"
          onClick={() => goTo(slideIndex - 1)}
          disabled={isFirst}
        >
          ← Prev
        </button>
        <div className="lecture-dots" role="group" aria-label="Slides">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`lecture-dot${i === slideIndex ? ' active' : ''}`}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => goTo(slideIndex + 1)}
          disabled={isLast}
        >
          Next →
        </button>
      </div>
    </section>
  );
}
