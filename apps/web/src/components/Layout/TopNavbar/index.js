"use client";

import React from "react";
import DarkMode from "./DarkMode";
import ChooseLanguage from "./ChooseLanguage";
import FullscreenButton from "./FullscreenButton";
import Profile from "./Profile";
import ControlPanel from "../ControlPanel";
// import SearchForm from "./SearchForm"; // Optional: Uncomment jika butuh
// import AppsMenu from "./AppsMenu";     // Optional: Uncomment jika butuh
import Image from "next/image";
import Link from "next/link";

const TopNavbar = ({ toogleActive }) => {
  React.useEffect(() => {
    let elementId = document.getElementById("header");
    function scrollHandler() {
      if (window.scrollY > 170) {
        elementId.classList.add("sticky");
      } else {
        elementId.classList.remove("sticky");
      }
    }
    document.addEventListener("scroll", scrollHandler);
    return () => document.removeEventListener("scroll", scrollHandler);
  }, []);

  return (
    <>
      <header
        className="header-area bg-white mb-4 rounded-bottom-15"
        id="header"
      >
        <div className="container-fluid p-0">
          <div className="row align-items-center">
            <div className="col-lg-5 col-sm-6">
              <div className="left-header-content">
                <ul className="d-flex align-items-center ps-0 mb-0 list-unstyled justify-content-center justify-content-sm-start">
                  <li className="hbm">
                    <button
                      className="header-burger-menu bg-transparent p-0 border-0"
                      onClick={toogleActive}
                    >
                      <i className="material-symbols-outlined fs-24">menu</i>
                    </button>
                  </li>

                  {/* Logo utama ke dashboard surat */}
                  <li className="logo-box">
                    <Link href="/dashboard/surat" className="logo">
                      <Image
                        src="/images/logo-bkpsdm.svg"
                        alt="BKPSDM"
                        width={120}
                        height={32}
                        priority
                      />
                    </Link>
                    <Link
                      href="/dashboard/surat"
                      className="logo white-logo"
                    >
                      <Image
                        src="/images/logo-bkpsdm-white.svg"
                        alt="BKPSDM"
                        width={120}
                        height={32}
                        priority
                      />
                    </Link>
                  </li>

                  {/* Optional: Search Form */}
                  {/* <li>
                    <SearchForm />
                  </li> */}

                  {/* Optional: Apps Menu (jika belum ada fitur lain, disembunyikan saja) */}
                  {/* <li>
                    <AppsMenu />
                  </li> */}
                </ul>
              </div>
            </div>

            <div className="col-lg-7 col-sm-6">
              <div className="right-header-content mt-2 mt-sm-0">
                <ul className="d-flex align-items-center justify-content-center justify-content-sm-end ps-0 mb-0 list-unstyled">
                  <li className="header-right-item">
                    <DarkMode />
                  </li>
                  <li className="header-right-item">
                    <FullscreenButton />
                  </li>
                  {/* Notifikasi surat/disposisi (aktifkan bila sudah ada fitur notif): */}
                  {/* <li className="header-right-item">
                    <Notifications />
                  </li> */}
                  <li className="header-right-item">
                    <Profile />
                  </li>

                </ul>
              </div>
            </div>
          </div>
        </div>
        {/* Horizontal nav bisa ganti ke menu utama surat jika dibutuhkan */}
        {/* <HorizontalNavbar /> */}
      </header>
    </>
  );
};

export default TopNavbar;