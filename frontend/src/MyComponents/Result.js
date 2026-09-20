function Result(props) {
  const result = props.result;

  // turn "Viral_Pneumonia" into "Viral pneumonia" for display
  const pretty = (name) => name.replace("_", " ");

  // sort the four classes so the most likely one is on top
  const rows = Object.entries(result.all_probabilities).sort(
    (a, b) => b[1] - a[1]
  );

  const percent = (value) => (value * 100).toFixed(1) + "%";

  return (
    <section className="panel">
      <div className="verdict">
        <span className="verdict-label">Most likely</span>
        <span className="verdict-class">{pretty(result.predicted_class)}</span>
        <span className="verdict-confidence">
          {percent(result.confidence)} confidence
        </span>
      </div>

      <div className="bars">
        {rows.map(([className, value]) => (
          <div className="bar-row" key={className}>
            <span className="bar-name">{pretty(className)}</span>
            <span className="bar-track">
              <span
                className="bar-fill"
                style={{ width: Math.max(value * 100, 0.5) + "%" }}
              />
            </span>
            <span className="bar-value">{percent(value)}</span>
          </div>
        ))}
      </div>

      {result.heatmap_image && (
        <div className="heatmap">
          <h2 className="heatmap-title">Where the model looked</h2>
          <div className="heatmap-frame">
            <img
              className="heatmap-img"
              src={"data:image/png;base64," + result.heatmap_image}
              alt="Grad-CAM heatmap over the X-ray"
            />
          </div>
          <p className="heatmap-note">
            Warmer colours mark the regions that pushed the model toward this
            class.
          </p>
        </div>
      )}
    </section>
  );
}

export default Result;
