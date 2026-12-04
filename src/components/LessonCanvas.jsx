// Lesson canvas (Phase 35) — renders one trace Step for the
// lesson player, mirroring the existing visualizers' markup and
// CSS classes exactly (bars from SortingVisualizer, boxes from
// ArrayVisualizer, graph SVG from GraphVisualizer, stack/queue/
// hash from their visualizers), so a lesson frame looks like the
// real thing. Scene canvases (bigo, callstack) render in
// LessonPlayer via their own components.
//
// Props: kind — 'bars' | 'boxes' | 'graph' | 'stack' | 'queue' |
// 'hash'; step — a backend Step (or a synthetic initial frame
// with the same fields).

const GRAPH_WIDTH = 560;
const GRAPH_HEIGHT = 320;
const NODE_RADIUS = 18;

function barState(step, index) {
  if (!step) return 'normal';
  if (step.sorted && step.sorted.includes(index)) return 'sorted';
  if (step.swapped && step.swapped.includes(index)) return 'swapped';
  if (step.highlight && step.highlight.includes(index)) return 'highlight';
  return 'normal';
}

function BarsCanvas({ step }) {
  const data = step && Array.isArray(step.data) ? step.data : [];
  return (
    <div className="bars" aria-label="Array bars">
      {data.map((value, index) => (
        <div className="bar-wrap" key={index}>
          <div
            className={`bar bar--${barState(step, index)}`}
            style={{ height: `${Math.max((value ?? 0) * 6, 12)}px` }}
            title={`index ${index}: ${value}`}
          />
          <span className="bar-value">{value ?? '·'}</span>
        </div>
      ))}
    </div>
  );
}

function boxClass(step, index) {
  if (!step) return 'box';
  if (step.sorted && step.sorted.includes(index)) return 'box found';
  if (step.highlight && step.highlight.includes(index)) return 'box probed';
  return 'box';
}

function BoxesCanvas({ step }) {
  const data = step && Array.isArray(step.data) ? step.data : [];
  return (
    <div className="boxes" aria-label="Array boxes">
      {data.map((value, index) => (
        <div className={boxClass(step, index)} key={index}>
          <span className="box-value">{value}</span>
          <span className="box-index">{index}</span>
        </div>
      ))}
    </div>
  );
}

function GraphCanvas({ step }) {
  const nodes = step && Array.isArray(step.nodes) ? step.nodes : [];
  const edges = step && Array.isArray(step.edges) ? step.edges : [];
  const highlighted = step && Array.isArray(step.highlight) ? step.highlight : [];
  const visited = step && Array.isArray(step.sorted) ? step.sorted : [];
  const byId = {};
  nodes.forEach((n) => {
    byId[n.id] = n;
  });
  function nodeClass(id) {
    if (highlighted.includes(id)) return 'graph-node highlighted';
    if (visited.includes(id)) return 'graph-node visited';
    return 'graph-node';
  }
  if (nodes.length === 0) {
    return <p className="empty-note">No graph yet.</p>;
  }
  return (
    <svg
      className="graph-svg"
      width={GRAPH_WIDTH}
      height={GRAPH_HEIGHT}
      viewBox={`0 0 ${GRAPH_WIDTH} ${GRAPH_HEIGHT}`}
      role="img"
      aria-label="Graph"
    >
      {edges.map((edge, i) => {
        const from = byId[edge.from];
        const to = byId[edge.to];
        if (!from || !to) return null;
        return (
          <g key={`e-${i}`}>
            <line
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              className="graph-edge"
            />
            {edge.weight != null && (
              <text
                x={(from.x + to.x) / 2}
                y={(from.y + to.y) / 2 - 8}
                className="graph-edge-label"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {edge.weight}
              </text>
            )}
          </g>
        );
      })}
      {nodes.map((node) => (
        <g key={node.id}>
          <circle
            cx={node.x}
            cy={node.y}
            r={NODE_RADIUS}
            className={nodeClass(node.id)}
          />
          <text
            x={node.x}
            y={node.y}
            className="graph-node-label"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {node.id}
          </text>
        </g>
      ))}
    </svg>
  );
}

function stackBoxClass(step, index) {
  if (!step) return 'stack-box';
  if (step.swapped && step.swapped.includes(index)) return 'stack-box changed';
  if (step.highlight && step.highlight.includes(index)) {
    return 'stack-box highlighted';
  }
  return 'stack-box';
}

function StackCanvas({ step }) {
  const data = step && Array.isArray(step.data) ? step.data : [];
  const rendered = [...data].reverse();
  return (
    <div className="stack-canvas" aria-label="Stack, top at the top">
      {rendered.length === 0 && <p className="empty-note">Stack is empty.</p>}
      {rendered.map((value, pos) => {
        const index = data.length - 1 - pos;
        const isTop = pos === 0;
        return (
          <div className="stack-row" key={index}>
            <div className={stackBoxClass(step, index)} title={`index ${index}: ${value}`}>
              {value}
            </div>
            {isTop && <span className="stack-top-label">TOP →</span>}
          </div>
        );
      })}
    </div>
  );
}

function queueBoxClass(step, index) {
  if (!step) return 'queue-box';
  if (step.swapped && step.swapped.includes(index)) return 'queue-box changed';
  if (step.highlight && step.highlight.includes(index)) {
    return 'queue-box highlighted';
  }
  return 'queue-box';
}

function QueueCanvas({ step }) {
  const data = step && Array.isArray(step.data) ? step.data : [];
  return (
    <div className="queue-canvas" aria-label="Queue, front on the left">
      <span className="queue-label">FRONT</span>
      <div className="queue-row">
        {data.length === 0 && <p className="empty-note">Queue is empty.</p>}
        {data.map((value, index) => (
          <div
            className={queueBoxClass(step, index)}
            key={index}
            title={`index ${index}: ${value}`}
          >
            {value}
          </div>
        ))}
      </div>
      <span className="queue-label">REAR</span>
    </div>
  );
}

function HashCanvas({ step }) {
  const table = step && Array.isArray(step.data) ? step.data : [];
  const highlighted = step && Array.isArray(step.highlight) ? step.highlight : [];
  const placed = step && Array.isArray(step.swapped) ? step.swapped : [];
  function rowClass(index) {
    if (placed.includes(index)) return 'hash-row placed';
    if (highlighted.includes(index)) return 'hash-row highlighted';
    return 'hash-row';
  }
  if (table.length === 0) {
    return <p className="empty-note">No table yet.</p>;
  }
  return (
    <div className="hash-table" aria-label="Hash table buckets">
      {table.map((value, index) => (
        <div key={index} className={rowClass(index)}>
          <span className="hash-index">{index}</span>
          <span className="hash-value">
            {value === null || value === undefined ? 'empty' : value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function LessonCanvas({ kind, step }) {
  switch (kind) {
    case 'bars':
      return <BarsCanvas step={step} />;
    case 'boxes':
      return <BoxesCanvas step={step} />;
    case 'graph':
      return <GraphCanvas step={step} />;
    case 'stack':
      return <StackCanvas step={step} />;
    case 'queue':
      return <QueueCanvas step={step} />;
    case 'hash':
      return <HashCanvas step={step} />;
    default:
      return <p className="empty-note">No visualization for this step.</p>;
  }
}
