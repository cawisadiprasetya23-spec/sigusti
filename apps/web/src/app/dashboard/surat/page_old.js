//D:\surat-menyurat-monorepo\apps\web\src\app\dashboard\surat\page.js
"use client";
import TotalSuratMasukBulanIni from "@/components/Dashboard/Surat/TotalSuratMasukBulanIni";
import TotalSuratMenungguDisposisi from "@/components/Dashboard/Surat/TotalSuratMenungguDisposisi";
import ListSuratMasukTerbaru from "@/components/Dashboard/Surat/ListSuratMasukTerbaru";
import ListSuratDisposisiHariIni from "@/components/Dashboard/Surat/ListSuratDisposisiHariIni";
import LogAktivitasSurat from "@/components/Dashboard/Surat/LogAktivitasSurat";
import { Row, Col } from "react-bootstrap";

// Pada best practice, data/angka diisi dengan fetch dari backend memakai useEffect/useSWR/query (lihat jawaban sebelumnya)

export default function Page() {
  return (
    <>
      <Row>
        <Col xs={12} md={12} lg={6} xxl={6}>
          <Row>
            <Col sm={6}>
              <TotalSuratMasukBulanIni />
            </Col>
            <Col sm={6}>
              <TotalSuratMenungguDisposisi />
            </Col>
          </Row>
        </Col>

        <Col xs={12} md={12} lg={6} xxl={6}>
          {/* Bisa tambahkan ringkasan disposisi, atau box custom lain */}
          <ListSuratDisposisiHariIni />
        </Col>
      </Row>

      <Row>
        <Col xl={12} xxl={8}>
          <ListSuratMasukTerbaru />
        </Col>
        <Col xl={12} xxl={4}>
          <LogAktivitasSurat />
        </Col>
      </Row>
    </>
  );
}