import { useEffect, useRef, useState } from 'react';
import { postTrace } from '../services/api.js';
import PseudocodePanel from './PseudocodePanel.jsx';
import LessonCanvas from './LessonCanvas.jsx';
import BigOIsometric, { BIGO_LINE_BY_SPOTLIGHT } from './BigOIsometric.jsx';
import CallStackScene from './CallStackScene.jsx';
import {
  getLessonProgress,
  markLessonComplete,
  recordLessonStep,
} from '../lib/progress.js';

// Lesson player (Phase 35) — Algo Lab layout: center canvas with
// a step-timeline strip under it, right rail with the
// explanation card (Back / "Next: <title>", STEP x/y, CONCEPT
// tag), the dark pseudocode card, and a counters card.
//
// Trace lessons fetch their backend traces once on mount; each
// lesson step maps to a trace frame via `at` ('initial' | index
// | 'last'). Scene lessons (Big-O, call stack) render from the
// step's `scene` params instead — no backend involved.
//
// Keyboard: listens to the app-wide 'dsa-shortcut' events
// (ArrowLeft/ArrowRight/R dispatched by App.jsx), same as every
// visualizer's usePlayback. Nav buttons blur after click so the
// shortcuts keep working (App ignores keys while a button has
// focus).
//
// Progress: every step change records via recordLessonStep
// (reaching the final step completes the lesson); the explicit
// "Mark complete" button completes from any step. Both dispatch
// 'dsa-lessons-changed' so the sidebar + progress card refresh.

function syntheticInitialFrame(traceCfg, steps) {
  const first = steps && steps.length > 0 ? steps[0] : null;
  return {
    data: traceCfg.initialData ?? [],
    highlight: [],
    swapped: [],
    sorted: [],
    message: '',
    nodes: first ? first.nodes : null,
    edges: first ? first.edges : null,
  };
}

function resolveFrame(stepDef, traceCfg, steps) {
  if (!steps || steps.length === 0) return null;
  if (stepDef.at === 'initial') return syntheticInitialFrame(traceCfg, steps);
  if (stepDef.at === 'last') return steps[steps.length - 1];
  const idx = Number.isFinite(stepDef.at) ? Math.floor(stepDef.at) : 0;
  return steps[Math.max(0, Math.min(idx, steps.length - 1))];
}

function computeCounter(spec, frame, steps, stepDef) {
  if (spec.value !== undefined) return spec.value;
  const list = Array.isArray(steps) ? steps : [];
  const idx =
    stepDef.at === 'last'
      ? list.length - 1
      : Number.isFinite(stepDef.at)
        ? Math.floor(stepDef.at)
        : -1;
  switch (spec.from) {
    case 'comparisons':
      return list.slice(0, idx + 1).filter((s) => s && s.line === 2).length;
    case 'swaps':
      return list.slice(0, idx + 1).filter((s) => s && s.line === 3).length;
    case 'visited':
      return frame && Array.isArray(frame.sorted) ? frame.sorted.length : 0;
    case 'probes':
      return idx + 1;
    case 'size':
      return frame && Array.isArray(frame.data) ? frame.data.length : 0;
    default:
      return '—';
  }
}

export default function LessonPlayer({
  lesson,
  initialStep = 0,
  onStepChange,
  onTryIt,
  onExit,
}) {
  const total = lesson.steps.length;
  const [stepIndex, setStepIndex] = useState(() =>
    Math.max(0, Math.min(initialStep, total - 1)),
  );
  const [traces, setTraces] = useState(null); // { key: { steps, error } }
  const [reloadKey, setReloadKey] = useState(0);
  const [completed, setCompleted] = useState(
    () => Boolean(getLessonProgress(lesson.id)?.completed),
  );
  // Big-O scene state — seeded from each step's scene params,
  // then free for the learner to play with.
  const [bigoN, setBigoN] = useState(2);
  const [bigoSpotlight, setBigoSpotlight] = useState('all');

  const stepDef = lesson.steps[stepIndex];
  const isLast = stepIndex === total - 1;
  const nextStep = isLast ? null : lesson.steps[stepIndex + 1];
  const canvasKind = stepDef.canvas || lesson.canvas;
  const traceKey = stepDef.trace || 'main';
  const traceCfg = (lesson.traces || {})[traceKey];
  const traceEntry = traces ? traces[traceKey] : null;
  const traceSteps = traceEntry ? traceEntry.steps : null;
  const traceError = traceEntry ? traceEntry.error : null;
  const frame =
    traceCfg && traceSteps ? resolveFrame(stepDef, traceCfg, traceSteps) : null;

  // Fetch every named trace once per lesson (parallel).
  useEffect(() => {
    let cancelled = false;
    const entries = Object.entries(lesson.traces || {});
    if (entries.length === 0) {
      setTraces({});
      return undefined;
    }
    setTraces(null);
    Promise.all(
      entries.map(async ([key, cfg]) => {
        try {
          const data = await postTrace(cfg.path, cfg.body);
          const list = Array.isArray(data.steps) ? data.steps : [];
          return [key, { steps: list, error: list.length === 0 ? 'The backend returned no steps.' : null }];
        } catch (err) {
          return [key, { steps: [], error: err.message }];
        }
      }),
    ).then((pairs) => {
      if (!cancelled) setTraces(Object.fromEntries(pairs));
    });
    return () => {
      cancelled = true;
    };
  }, [lesson.id, reloadKey]);

  // Record progress + notify the parent (URL sync) + sidebar.
  const firstRecord = useRef(true);
  useEffect(() => {
    recordLessonStep(lesson.id, stepIndex, total);
    if (stepIndex === total - 1) setCompleted(true);
    window.dispatchEvent(new CustomEvent('dsa-lessons-changed'));
    window.dispatchEvent(
      new CustomEvent('dsa-lesson-opened', { detail: { lessonId: lesson.id } }),
    );
    if (!firstRecord.current && onStepChange) onStepChange(stepIndex);
    firstRecord.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id, stepIndex, total]);

  // Big-O scene: each lesson step reseeds n + spotlight.
  useEffect(() => {
    if (canvasKind === 'bigo' && stepDef.scene) {
      if (Number.isFinite(stepDef.scene.n)) setBigoN(stepDef.scene.n);
      if (stepDef.scene.spotlight) setBigoSpotlight(stepDef.scene.spotlight);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, lesson.id]);

  function goTo(index) {
    setStepIndex(Math.max(0, Math.min(index, total - 1)));
  }
  function goNext() {
    goTo(stepIndex + 1);
  }
  function goBack() {
    goTo(stepIndex - 1);
  }
  function handleMarkComplete() {
    markLessonComplete(lesson.id, total);
    setCompleted(true);
    window.dispatchEvent(new CustomEvent('dsa-lessons-changed'));
  }

  // Arrow-key stepping via the app-wide shortcut events.
  useEffect(() => {
    function onShortcut(e) {
      const action = e.detail && e.detail.action;
      if (action === 'stepForward') goNext();
      else if (action === 'stepBack') goBack();
      else if (action === 'reset') goTo(0);
    }
    window.addEventListener('dsa-shortcut', onShortcut);
    return () => window.removeEventListener('dsa-shortcut', onShortcut);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, total]);

  // Pseudocode highlight: Big-O follows the live spotlight;
  // every other lesson uses the step's authored line.
  const activeLine =
    canvasKind === 'bigo'
      ? (BIGO_LINE_BY_SPOTLIGHT[bigoSpotlight] ?? stepDef.line ?? 0)
      : (stepDef.line ?? 0);

  // Counters: per-step override wins; else the lesson spec.
  const counterRows =
    stepDef.counters ||
    (lesson.counterSpec || []).map((spec) => ({
      label: spec.label,
      value: computeCounter(spec, frame, traceSteps, stepDef),
    }));

  const showTraceError = traceCfg && traceError && !frame;
  const showLoading = traceCfg && !traces;

  return (
    <section className="lesson-player" aria-label={`Lesson: ${lesson.title}`}>
      <div className="lesson-head">
        <button type="button" className="lesson-back-link" onClick={onExit}>
          ← All lessons
        </button>
        <h2>{lesson.title}</h2>
        {completed && <span className="lesson-done-badge">✓ Completed</span>}
      </div>

      <div className="lesson-layout">
        <div className="lesson-stage-col">
          <div className="canvas lesson-canvas">
            {canvasKind === 'bigo' ? (
              <BigOIsometric
                n={bigoN}
                spotlight={bigoSpotlight}
                onNChange={setBigoN}
                onSpotlightChange={setBigoSpotlight}
              />
            ) : canvasKind === 'callstack' ? (
              <CallStackScene frames={stepDef.scene?.frames} />
            ) : showLoading ? (
              <p className="note">Loading visualization…</p>
            ) : showTraceError ? (
              <div className="lesson-trace-error">
                <p className="error">Could not load the visualization: {traceError}</p>
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                >
                  Retry
                </button>
              </div>
            ) : (
              <LessonCanvas kind={canvasKind} step={frame} />
            )}
          </div>
          {frame && frame.message && (
            <p className="message">{frame.message}</p>
          )}

          {/* Timeline strip: one numbered node per lesson step. */}
          <div className="lesson-timeline" aria-label="Lesson steps">
            <span className="lesson-timeline-label">In this lesson</span>
            <div className="lesson-timeline-track">
              {lesson.steps.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  className={
                    i === stepIndex
                      ? 'lesson-node current'
                      : i < stepIndex
                        ? 'lesson-node done'
                        : 'lesson-node'
                  }
                  title={s.title}
                  aria-label={`Step ${i + 1}: ${s.title}`}
                  aria-current={i === stepIndex ? 'step' : undefined}
                  onClick={(e) => {
                    goTo(i);
                    e.currentTarget.blur();
                  }}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="lesson-rail">
          <div className="lesson-card lesson-explain">
            <div className="lesson-card-meta">
              <span className="lesson-concept">{lesson.concept}</span>
              <span className="lesson-step-count">
                Step {stepIndex + 1} / {total}
              </span>
            </div>
            <h3>{stepDef.title}</h3>
            <p>{stepDef.body}</p>
            {stepDef.callout && (
              <div
                className={`lesson-callout lesson-callout--${stepDef.callout.type
                  .toLowerCase()
                  .replace(/\s+/g, '-')}`}
              >
                <span className="lesson-callout-type">{stepDef.callout.type}</span>
                <p>{stepDef.callout.text}</p>
              </div>
            )}
            <div className="lesson-nav">
              <button
                type="button"
                onClick={(e) => {
                  goBack();
                  e.currentTarget.blur();
                }}
                disabled={stepIndex === 0}
              >
                ← Back
              </button>
              {isLast ? (
                completed ? (
                  <button
                    type="button"
                    className="primary"
                    onClick={(e) => {
                      goTo(0);
                      e.currentTarget.blur();
                    }}
                  >
                    ↺ Restart lesson
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary"
                    onClick={handleMarkComplete}
                  >
                    ✓ Mark complete
                  </button>
                )
              ) : (
                <button
                  type="button"
                  className="primary"
                  onClick={(e) => {
                    goNext();
                    e.currentTarget.blur();
                  }}
                >
                  Next: {nextStep.title} →
                </button>
              )}
            </div>
            {!completed && !isLast && (
              <button
                type="button"
                className="lesson-mark-link"
                onClick={handleMarkComplete}
              >
                Mark complete
              </button>
            )}
            {isLast && lesson.tryIt && onTryIt && (
              <button
                type="button"
                className="lesson-tryit"
                onClick={() => onTryIt(lesson.tryIt.module, lesson.tryIt.input)}
              >
                Open in the visualizer →
              </button>
            )}
          </div>

          {lesson.pseudocode && (
            <PseudocodePanel
              title={lesson.pseudocode.title}
              lines={lesson.pseudocode.lines}
              activeLine={activeLine}
            />
          )}

          {counterRows.length > 0 && (
            <div className="lesson-card lesson-counters-card">
              <h4>Counters</h4>
              <dl>
                {counterRows.map((row, i) => (
                  <div className="lesson-counter-row" key={i}>
                    <dt>{row.label}</dt>
                    <dd>{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
