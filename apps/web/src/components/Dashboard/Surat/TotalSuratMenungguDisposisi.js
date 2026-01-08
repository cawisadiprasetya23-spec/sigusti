"use client";

import { Card } from "react-bootstrap";
import { useEffect, useState } from "react";

/*
  Komponen ini secara best practice menerima data total dari API.
  Untuk MVP, data di-fetch langsung dari backend (misal endpoint /api/dashboard/total-menunggu-disposisi)
  Nanti endpoint /api/dashboard/total-menunggu-disposisi di-backend return: { total: 8 }
*/

export default function TotalSuratMenungguDisposisi() {
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch total surat yang statusnya belum didisposisi
    const token = localStorage.getItem("token");
    fetch("http://localhost:5000/api/dashboard/total-menunggu-disposisi", {
      headers: {
        "Authorization": "Bearer " + token
      }
    })
      .then(res => res.json())
      .then(data => setTotal(data.total || 0))
      .catch(() => setTotal(0))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Card
      className="border-0 rounded-3 mb-4"
      style={{
        background: "linear-gradient(108deg, #F9AA33 0%, #B26A00 100%)",
      }}
    >
      <Card.Body className="p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="d-inline-block px-3 bg-warning bg-opacity-25 text-warning border border-warning rounded-pill fs-12 fw-medium">
            Menunggu Disposisi
          </span>
          <div className="fs-12" style={{ color: "#B1BBC8" }}>
            Surat Masuk
          </div>
        </div>

        <div className="d-flex align-items-end">
          <div className="flex-grow-1">
            <h4 className="fs-28 mb-0 text-white">
              {loading ? "..." : total}
            </h4>
          </div>
          <div className="flex-shrink-0 me-3 me-auto">
            <i
              className="ri-mail-send-line fs-24 bg-warning d-inline-block text-center rounded-circle text-white"
              style={{ width: "50px", height: "50px", lineHeight: "50px" }}
            />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}