export default function PdfCanvas({ canvasRef }) {
  return (
    <div className="d-flex justify-content-center p-3">
      <canvas ref={canvasRef} style={{ border: "1px solid #ddd" }} />
    </div>
  );
}
