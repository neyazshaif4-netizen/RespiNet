import { useRef, useState } from "react";

function UploadBox(props) {
  // gives us a handle on the hidden <input type="file">
  const inputRef = useRef(null);
  // true while a file is being dragged over the box
  const [dragging, setDragging] = useState(false);

  const openFilePicker = () => {
    inputRef.current.click();
  };

  const onInputChange = (e) => {
    const picked = e.target.files[0];
    if (picked) props.onFile(picked);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped && dropped.type.startsWith("image/")) {
      props.onFile(dropped);
    }
  };

  return (
    <section className="panel">
      <div
        className={dragging ? "dropzone dropzone-active" : "dropzone"}
        onClick={openFilePicker}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") openFilePicker();
        }}
      >
        {props.preview ? (
          <img className="preview" src={props.preview} alt="Selected X-ray" />
        ) : (
          <div className="dropzone-empty">
            <p className="dropzone-line">Drop an X-ray here</p>
            <p className="dropzone-hint">or click to choose a file</p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={onInputChange}
          style={{ display: "none" }}
        />
      </div>

      {props.fileName && <p className="filename">{props.fileName}</p>}

      <div className="actions">
        <button
          className="btn btn-primary"
          onClick={props.onAnalyse}
          disabled={!props.fileName || props.loading}
        >
          {props.loading ? "Analysing…" : "Analyse X-ray"}
        </button>

        {props.fileName && (
          <button className="btn btn-quiet" onClick={props.onReset}>
            Clear
          </button>
        )}
      </div>
    </section>
  );
}

export default UploadBox;
