// AuxPanel — draws the extra Step fields used by Counting and
// Radix sort. `step.aux` (counting) is the count array; `step.buckets`
// (radix) is the 10 digit buckets. Both are nullable / may be absent
// on steps from other algorithms, in which case nothing is drawn.

export default function AuxPanel({ step }) {
  if (!step) return null;

  const aux = step.aux ?? null;
  const buckets = step.buckets ?? null;
  if (!aux && !buckets) return null;

  return (
    <div className="aux-panel">
      {aux && (
        <div className="aux-block" aria-label="Count array">
          <p className="aux-title">Count array</p>
          <div className="aux-boxes">
            {aux.map((count, index) => (
              <div className="aux-box" key={index}>
                <span className="aux-index">count[{index}]</span>
                <span className="aux-value">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {buckets && (
        <div className="aux-block" aria-label="Digit buckets">
          <p className="aux-title">Buckets (by digit)</p>
          <div className="bucket-cols">
            {buckets.map((bucket, index) => (
              <div className="bucket-col" key={index}>
                <span className="bucket-label">{index}</span>
                {bucket.length === 0 ? (
                  <span className="bucket-empty">—</span>
                ) : (
                  bucket.map((value, pos) => (
                    <span className="bucket-value" key={pos}>
                      {value}
                    </span>
                  ))
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
