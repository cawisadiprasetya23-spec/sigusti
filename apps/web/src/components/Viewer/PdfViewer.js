"use client";

import { useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import PdfToolbar from "./PdfToolbar";
import PdfCanvas from "./PdfCanvas";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function PdfViewer({ url }) {
  const canvasRef = useRef(null);
  const [pdf, setPdf] = useState(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1.2);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    const loadPdf = async () => {
      const loadingTask = pdfjsLib.getDocument(url);
      const pdfDoc = await loadingTask.promise;
      setPdf(pdfDoc);
    };
    loadPdf();
  }, [url]);

  useEffect(() => {
    if (!pdf) return;
    renderPage();
  }, [pdf, page, zoom, rotation]);

  const renderPage = async () => {
    const pdfPage = await pdf.getPage(page);
    const viewport = pdfPage.getViewport({ scale: zoom, rotation });

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await pdfPage.render({ canvasContext: ctx, viewport }).promise;
  };

  return (
    <div className="border rounded shadow-sm">
      <PdfToolbar
        zoomIn={() => setZoom((z) => z + 0.2)}
        zoomOut={() => setZoom((z) => Math.max(0.4, z - 0.2))}
        rotate={() => setRotation((r) => (r + 90) % 360)}
        reset={() => {
          setZoom(1.2);
          setRotation(0);
        }}
        zoomLevel={zoom}
        rotation={rotation}
      />

      <PdfCanvas canvasRef={canvasRef} />

      {pdf && (
        <div className="d-flex justify-content-between p-2 border-top bg-light">
          <button
            className="btn btn-sm btn-outline-secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </button>

          <span className="small text-muted">
            Page {page} of {pdf.numPages}
          </span>

          <button
            className="btn btn-sm btn-outline-secondary"
            disabled={page >= pdf.numPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
