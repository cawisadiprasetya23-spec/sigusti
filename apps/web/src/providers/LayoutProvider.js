"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { SessionProvider } from "next-auth/react";

import LeftSidebar from "@/components/Layout/LeftSidebar";
import TopNavbar from "@/components/Layout/TopNavbar";
import Footer from "@/components/Layout/Footer";
import ControlPanel from "@/components/Layout/ControlPanel";

const LayoutProvider = ({ children }) => {
  const [active, setActive] = useState(false);
  const pathname = usePathname();

  const toogleActive = () => setActive(!active);

  const hideLayout =
    pathname.startsWith("/authentication") ||
    pathname === "/" ||
    pathname.startsWith("/front-pages");

  return (
    <SessionProvider>
      <div className={`main-wrapper-content ${active && "active"}`}>
        {!hideLayout && <LeftSidebar toogleActive={toogleActive} />}

        <div className="main-content d-flex flex-column">
          {!hideLayout && <TopNavbar toogleActive={toogleActive} />}

          {children}

          {!hideLayout && <Footer />}
        </div>
      </div>

      <div
        style={{
          position: "fixed",
          bottom: "0",
          right: "0",
          opacity: "0",
          visibility: "hidden",
        }}
      >
        <ControlPanel />
      </div>
    </SessionProvider>
  );
};

export default LayoutProvider;
