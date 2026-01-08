"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Accordion } from "react-bootstrap";
import { useSession } from "next-auth/react";

import { buildMenuForRole, resolveRoleSlug } from "@/lib/rbac/menu";
import { MENU_GROUP_ID } from "@/config/rbac/menuConfig";

// ===============================
// GROUP ORDER & ICONS
// ===============================
const GROUP_ORDER = [
  "dashboard",
  MENU_GROUP_ID.USER_MANAGEMENT,
  MENU_GROUP_ID.SURAT_MASUK,
  MENU_GROUP_ID.SURAT_KELUAR,
  MENU_GROUP_ID.MASTER_DATA,
];

const ICON_BY_GROUP = {
  dashboard: "dashboard",
  [MENU_GROUP_ID.USER_MANAGEMENT]: "account_circle",
  [MENU_GROUP_ID.SURAT_MASUK]: "inbox",
  [MENU_GROUP_ID.SURAT_KELUAR]: "send",
  [MENU_GROUP_ID.MASTER_DATA]: "database",
};

// ===============================
// HELPERS
// ===============================
function sortGroups(groups) {
  const idx = new Map(GROUP_ORDER.map((g, i) => [g, i]));
  return [...groups].sort(
    (a, b) => (idx.get(a.groupId) ?? 999) - (idx.get(b.groupId) ?? 999)
  );
}

function isActivePath(pathname, href) {
  return pathname === href || pathname?.startsWith(href + "/");
}

// ===============================
// SIDEBAR COMPONENT
// ===============================
export default function LeftSidebar({ toogleActive }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const roleSlug = resolveRoleSlug(session?.user);
  const { groups } = buildMenuForRole({ roleSlug, pathname });
  const orderedGroups = sortGroups(groups);

  // Tentukan group mana yang terbuka berdasarkan halaman aktif
  /*
  const defaultActiveKey = (() => {
    const idx = orderedGroups.findIndex((g) =>
      g.items.some((it) => isActivePath(pathname, it.href))
    );
    return idx >= 0 ? String(idx) : "0";
  })();
  */
const defaultActiveKey = 0;
  return (
    <div className="sidebar-area">
      {/* LOGO */}
      <div className="logo position-relative mb-4">
        <Link
          href="/dashboard"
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
          type="button"
        >
          <i className="material-symbols-outlined fs-24">close</i>
        </button>
      </div>

      {/* MENU */}
      <div className="sidebar-menu">
        <Accordion defaultActiveKey={defaultActiveKey} flush>
          {orderedGroups.map((g, index) => {
            const icon = ICON_BY_GROUP[g.groupId] || "apps";

            return (
              <Accordion.Item eventKey={String(index)} key={g.groupId}>
                <Accordion.Header>
                  <i className="material-symbols-outlined">{icon}</i>
                  <span className="title ms-2">{g.title}</span>
                </Accordion.Header>

                <Accordion.Body>
                  <ul className="sub-menu">
                    {g.items.map((it) => {
                      const active = isActivePath(pathname, it.href);

                      return (
                        <li className="menu-item" key={it.id}>
                          <Link
                            href={it.href}
                            className={`menu-link ${active ? "active" : ""}`}
                          >
                            {it.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </Accordion.Body>
              </Accordion.Item>
            );
          })}
        </Accordion>
      </div>
    </div>
  );
}
