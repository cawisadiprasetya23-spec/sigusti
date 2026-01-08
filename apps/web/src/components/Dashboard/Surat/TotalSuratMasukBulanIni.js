"use client";

import { Card } from "react-bootstrap";

export default function TotalSuratMasukBulanIni({ total }) {
  return (
    <Card
      className="border-0 rounded-3 mb-4"
      style={{
        background: "linear-gradient(108deg, #3A4252 0%, #23272E 100%)",
      }}
    >
      <Card.Body className="p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <span className="d-inline-block px-3 bg-primary bg-opacity-25 text-primary border border-primary rounded-pill fs-12 fw-medium">
            Bulan ini
          </span>
          <div className="fs-12" style={{ color: "#B1BBC8" }}>
            Total Surat Masuk
          </div>
        </div>
        <div className="d-flex align-items-end">
          <div className="flex-grow-1">
            <h4 className="fs-28 mb-0 text-white">{total}</h4>
          </div>
          <div className="flex-shrink-0 me-3 me-auto">
            <i
              className="ri-mail-unread-line fs-24 bg-primary d-inline-block text-center rounded-circle text-white"
              style={{ width: "50px", height: "50px", lineHeight: "50px" }}
            />
          </div>
        </div>
      </Card.Body>
    </Card>
  );
}