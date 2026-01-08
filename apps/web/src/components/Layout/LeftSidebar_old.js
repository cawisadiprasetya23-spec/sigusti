"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Accordion } from "react-bootstrap";
import { useEffect, useState } from "react";

function useUserRole() {
  const [role, setRole] = useState("");
  useEffect(() => {
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("user");
      if (userStr) {
        try {
          setRole(JSON.parse(userStr).role || "");
        } catch {
          setRole("");
        }
      }
    }
  }, []);
  return role;
}

const getSuratMasukIdFromPathname = (pathname) => {
  // contoh pathname: /dashboard/surat-masuk/123/monitoring
  const m = pathname?.match(/^\/dashboard\/surat-masuk\/(\d+)(\/|$)/);
  return m ? m[1] : null;
};

const LeftSidebar = ({ toogleActive }) => {
  const pathname = usePathname();
  const role = useUserRole();
  // ... di dalam komponen LeftSidebar, setelah kamu punya `pathname`:
  const suratMasukId = getSuratMasukIdFromPathname(pathname);
  
  return (
    <div className="sidebar-area">
      {/* LOGO */}
      <div className="logo position-relative mb-4">
        <Link
          href="/dashboard/surat"
          className="d-block text-decoration-none position-relative"
        >
          <Image
            src="/images/logo-bkpsdm.svg"
            alt="logo"
            width={32}
            height={32}
            priority
          />
          <span className="logo-text fw-bold text-dark ms-2">SIPANDAI</span>
        </Link>
        <button
          className="sidebar-burger-menu bg-transparent p-0 border-0 opacity-0 z-n1 position-absolute top-50 end-0 translate-middle-y"
          onClick={toogleActive}
        >
          <i className="material-symbols-outlined fs-24">close</i>
        </button>
      </div>

      <div className="sidebar-menu">
        <Accordion defaultActiveKey="0" flush alwaysOpen>
          {/* Master Profil */}
          <Accordion.Item eventKey="0">
            <Accordion.Header>
              <i className="material-symbols-outlined">account_circle</i>
              <span className="title ms-2">Manajemen Pengguna</span>
            </Accordion.Header>

            <Accordion.Body>
              <ul className="sub-menu">

                {/* ROLE */}
                <li className="menu-item">
                  <Link
                    href="/dashboard/manajemen-pengguna/role"
                    className={`menu-link ${
                      pathname.startsWith("/dashboard/manajemen-pengguna/role") ? "active" : ""
                    }`}
                  >
                    Role
                  </Link>
                </li>

                {/* USER */}
                <li className="menu-item">
                  <Link
                    href="/dashboard/manajemen-pengguna/user"
                    className={`menu-link ${
                      pathname.startsWith("/dashboard/manajemen-pengguna/user") ? "active" : ""
                    }`}
                  >
                    User
                  </Link>
                </li>

                {/* UBAH PASSWORD */}
                <li className="menu-item">
                  <Link
                    href="/dashboard/manajemen-pengguna/ubah-password"
                    className={`menu-link ${
                      pathname.startsWith("/dashboard/manajemen-pengguna/ubah-password") ? "active" : ""
                    }`}
                  >
                    Ubah Password
                  </Link>
                </li>
              </ul>
            </Accordion.Body>
          </Accordion.Item>


          {/* Surat Masuk (Inbox) */}
          <Accordion.Item eventKey="1">
            <Accordion.Header>
              <i className="material-symbols-outlined">inbox</i>
              <span className="title ms-2">Surat Masuk (Inbox)</span>
            </Accordion.Header>
            <Accordion.Body>
              <ul className="sub-menu">
                <li className="menu-item">
                  <Link
                    href="/dashboard/surat-masuk"
                    className={`menu-link ${pathname === "/dashboard/surat-masuk" ? "active" : ""}`}
                  >
                    Agenda Surat Masuk
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/dashboard/surat-masuk/disposisi"
                    className={`menu-link ${
                      pathname === "/dashboard/surat-masuk/disposisi" ? "active" : ""
                    }`}
                  >
                    Disposisi Surat Masuk
                  </Link>
                </li>

                {suratMasukId && (
                  <>
                    <li className="menu-item">
                      <Link
                        href={`/dashboard/surat-masuk/${suratMasukId}/timeline`}
                        className={`menu-link ${
                          pathname === `/dashboard/surat-masuk/${suratMasukId}/timeline` ? "active" : ""
                        }`}
                      >
                        Timeline & Log Surat Masuk
                      </Link>
                    </li>

                    <li className="menu-item">
                      <Link
                        href={`/dashboard/surat-masuk/${suratMasukId}/lampiran`}
                        className={`menu-link ${
                          pathname === `/dashboard/surat-masuk/${suratMasukId}/lampiran` ? "active" : ""
                        }`}
                      >
                        Lampiran & Preview Surat Masuk
                      </Link>
                    </li>
                  </>
                )}

              </ul>
            </Accordion.Body>
          </Accordion.Item>

          {/* Surat Keluar (Outbox) */}
          <Accordion.Item eventKey="2">
            <Accordion.Header>
              <i className="material-symbols-outlined">send</i>
              <span className="title ms-2">Surat Keluar (Outbox)</span>
            </Accordion.Header>
            <Accordion.Body>
              <ul className="sub-menu">
                <li className="menu-item">
                  <Link
                    href="/surat-keluar/draft"
                    className={`menu-link ${pathname === "/surat-keluar/draft" ? "active" : ""}`}
                  >
                    Draft & Review Surat Keluar
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/surat-keluar/numbering"
                    className={`menu-link ${pathname === "/surat-keluar/numbering" ? "active" : ""}`}
                  >
                    Penomoran Surat Keluar
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/surat-keluar/approval"
                    className={`menu-link ${pathname === "/surat-keluar/approval" ? "active" : ""}`}
                  >
                    Persetujuan & TTD Surat Keluar
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/surat-keluar/print"
                    className={`menu-link ${pathname === "/surat-keluar/print" ? "active" : ""}`}
                  >
                    Cetak & Arsipkan Surat Keluar
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/surat-keluar/template"
                    className={`menu-link ${pathname === "/surat-keluar/template" ? "active" : ""}`}
                  >
                    Template Surat, QR, & Verifikasi Hash
                  </Link>
                </li>
              </ul>
            </Accordion.Body>
          </Accordion.Item>

          {/* Master Data */}
          <Accordion.Item eventKey="3">
            <Accordion.Header>
              <i className="material-symbols-outlined">database</i>
              <span className="title ms-2">Master Data</span>
            </Accordion.Header>
            <Accordion.Body>
              <ul className="sub-menu">
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/unit-kerja"
                    className={`menu-link ${pathname === "/dashboard/master-data/unit-kerja" ? "active" : ""}`}
                  >
                    Unit Kerja
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/surat-classifications"
                    className={`menu-link ${pathname === "/dashboard/master-data/surat-classifications" ? "active" : ""}`}
                  >
                    Klasifikasi Surat
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/sifat-surat"
                    className={`menu-link ${pathname === "/dashboard/master-data/sifat-surat" ? "active" : ""}`}
                  >
                    Sifat Surat
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/pejabat-penandatangan"
                    className={`menu-link ${pathname === "/dashboard/master-data/pejabat-penandatangan" ? "active" : ""}`}
                  >
                    Pejabat Penandatangan
                  </Link>
                </li>
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/jenis-surat"
                    className={`menu-link ${pathname === "/dashboard/master-data/jenis-surat" ? "active" : ""}`}
                  >
                    Jenis Surat
                  </Link>
                </li>        
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/media-surat"
                    className={`menu-link ${pathname === "/dashboard/master-data/media-surat" ? "active" : ""}`}
                  >
                    Media Surat
                  </Link>
                </li>   
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/status-surat"
                    className={`menu-link ${pathname === "/dashboard/master-data/status-surat" ? "active" : ""}`}
                  >
                    Status Surat
                  </Link>
                </li>                                             
                <li className="menu-item">
                  <Link
                    href="/dashboard/master-data/audit-log"
                    className={`menu-link ${pathname === "/dashboard/master-data/audit-log" ? "active" : ""}`}
                  >
                    Audit Log (Semua Aksi)
                  </Link>
                </li>
              </ul>
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </div>
    </div>
  );
};

export default LeftSidebar;