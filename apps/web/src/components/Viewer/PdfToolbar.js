export default function PdfToolbar({
  zoomIn,
  zoomOut,
  rotate,
  reset,
  zoomLevel,
  rotation,
}) {
  return (
    <div className="d-flex align-items-center gap-2 p-2 border-bottom bg-light">
      <button className="btn btn-sm btn-outline-primary" onClick={zoomIn}>
        Zoom +
      </button>
      <button className="btn btn-sm btn-outline-primary" onClick={zoomOut}>
        Zoom -
      </button>
      <button className="btn btn-sm btn-outline-secondary" onClick={rotate}>
        Rotate
      </button>
      <button className="btn btn-sm btn-outline-dark" onClick={reset}>
        Reset
      </button>

      <span className="ms-3 text-muted small">
        Zoom: {Math.round(zoomLevel * 100)}% | Rotate: {rotation}°
      </span>
    </div>
  );
}
