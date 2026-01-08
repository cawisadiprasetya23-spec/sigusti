"use client";

import { Card, Row, Col, Form } from "react-bootstrap";
import type { SuratMasukStats as SuratMasukStatsType } from "@/lib/services/SuratMasukService";
import CountUp from "react-countup";

interface Props {
  stats: SuratMasukStatsType | null;
  startDate: string;
  endDate: string;
  setStartDate: (v: string) => void;
  setEndDate: (v: string) => void;
}

const STAT_CONFIG = [
  {
    key: "total",
    label: "Total Surat",
    bg: "#f8f9fa",
    textColor: "#212529",
  },
  {
    key: "not_disposed",
    label: "Belum Didisposisi",
    bg: "#fff3cd",
    textColor: "#856404",
  },
  {
    key: "in_disposition",
    label: "Dalam Proses",
    bg: "#d1ecf1",
    textColor: "#0c5460",
  },
  {
    key: "completed",
    label: "Selesai",
    bg: "#d4edda",
    textColor: "#155724",
  },
];

export default function SuratMasukStats({
  stats,
  startDate,
  endDate,
  setStartDate,
  setEndDate,
}: Props) {
  return (
    <>
      <Row className="mb-2">
        <Col md={6} sm={12} className="mb-2">
          <Form.Label className="small mb-1">Filter Tanggal Mulai</Form.Label>
          <Form.Control
            type="date"
            size="sm"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </Col>
        <Col md={6} sm={12} className="mb-2">
          <Form.Label className="small mb-1">Filter Tanggal Selesai</Form.Label>
          <Form.Control
            type="date"
            size="sm"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Col>
      </Row>

      <Row className="mb-3">
        {STAT_CONFIG.map((stat) => {
          const value = stats?.[stat.key] ?? 0;
          const isNumber = typeof value === "number";

          return (
            <Col key={stat.key} md={3} sm={6} xs={12} className="mb-2">
              <Card
                className="shadow-sm border-0 h-100"
                style={{
                  backgroundColor: stat.bg,
                  color: stat.textColor,
                  minHeight: 110,
                }}
              >
                <Card.Body className="d-flex flex-column justify-content-center align-items-center text-center">
                  <div className="text-muted small mb-1">{stat.label}</div>
                  <div className="fs-4 fw-bold">
                    {stats ? (
                      isNumber ? (
                        <CountUp
                          end={value as number}
                          duration={0.8}
                          separator="."
                        />
                      ) : (
                        "-"
                      )
                    ) : (
                      "-"
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
    </>
  );
}
