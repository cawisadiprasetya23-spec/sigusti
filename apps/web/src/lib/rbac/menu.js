// apps/web/src/lib/rbac/menu.js
import { MENU_CONFIG, ROLE } from "@/config/rbac/menuConfig";

const ROLE_ID_TO_SLUG = {
  1: ROLE.SUPERADMIN,
  2: ROLE.ADMIN,
  3: ROLE.OPERATOR,
  4: ROLE.KABID,
  5: ROLE.SEKRETARIS,
  6: ROLE.KABAN,
};

export function resolveRoleSlug(sessionUser) {
  const slug = sessionUser?.role_slug || sessionUser?.role || sessionUser?.slug;
  if (slug) return String(slug);

  const roleId = sessionUser?.role_id;
  if (roleId && ROLE_ID_TO_SLUG[roleId]) return ROLE_ID_TO_SLUG[roleId];

  return ROLE.OPERATOR;
}

export function getSuratMasukIdFromPathname(pathname) {
  const m = pathname?.match(/^\/dashboard\/surat-masuk\/(\d+)(\/|$)/);
  return m ? m[1] : null;
}

export function buildMenuForRole({ roleSlug, pathname }) {
  const suratMasukId = getSuratMasukIdFromPathname(pathname);
  const ctx = { suratMasukId };

  const groups = [];

  for (const g of MENU_CONFIG) {
    if (g.roles && !g.roles.includes(roleSlug)) continue;

    const items = [];
    for (const it of g.items || []) {
      if (it.roles && !it.roles.includes(roleSlug)) continue;

      const context = it.context || "global";
      if (context === "surat-masuk" && !suratMasukId) continue;

      const href = typeof it.href === "function" ? it.href(ctx) : it.href;

      items.push({
        id: it.id,
        label: it.label,
        href,
      });
    }

    if (items.length > 0) {
      groups.push({
        groupId: g.groupId,
        title: g.title,
        items,
      });
    }
  }

  return { groups, suratMasukId };
}
