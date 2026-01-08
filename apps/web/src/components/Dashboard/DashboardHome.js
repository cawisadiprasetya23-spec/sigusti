"use client";

import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import DashboardAdmin from "@/components/Dashboard/roles/DashboardAdmin";
import DashboardKabid from "@/components/Dashboard/roles/DashboardKabid";
import DashboardSekretariat from "@/components/Dashboard/roles/DashboardSekretariat";
import DashboardKepalaBadan from "@/components/Dashboard/roles/DashboardKepalaBadan";
import { readJsonResponse } from "@/lib/http/readJsonResponse";

const ROLE_ID_TO_SLUG = {
  1: "superadmin",
  2: "admin",
  3: "operator",
  4: "kabid",
  5: "sekretaris",
  6: "kepala-badan",
};

function resolveRoleSlug(user) {
  const slug = user?.role_slug || user?.role || user?.slug;
  if (slug) return String(slug).toLowerCase();
  const id = user?.role_id;
  return ROLE_ID_TO_SLUG[id] || "operator";
}

export default function DashboardHome() {
  const { data: session } = useSession();
  const token = session?.backendToken || session?.user?.backendToken;
  const role = useMemo(() => resolveRoleSlug(session?.user), [session?.user]);
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  const [summary, setSummary] = useState(null);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;

    const run = async () => {
      setLoading(true);
      try {
        // debug optional (hindari fetch double di production)
        if (process.env.NODE_ENV !== "production") {
          try {
            const meRes = await fetch(`${apiBase}/api/auth/me`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (meRes.ok) {
              const meJson = await readJsonResponse(meRes);
              if (meJson?.success) console.log("AUTH ME:", meJson.user);
            }
          } catch (e) {
            console.warn("Skip /api/auth/me check:", e?.message || e);
          }
        }

        const res = await fetch(`${apiBase}/api/dashboard/summary`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await readJsonResponse(res);
        if (!res.ok || !json.success) throw new Error(json.message || "Gagal memuat dashboard");

        setSummary(json.data);
        setNotice("");
      } catch (e) {
        console.error(e);
        setNotice(e.message || "Gagal memuat dashboard");
        setSummary(null);
      } finally {
        setLoading(false);
      }
    };

    run();
  }, [token, apiBase]);

  if (notice) return <div className="alert alert-danger">{notice}</div>;
  if (loading && !summary) return <div className="text-muted">Memuat dashboard...</div>;

  // ✅ operator + sekretaris = Sekretariat dashboard (sesuai konsep final)
  if (role === "operator" || role === "sekretaris") {
    return <DashboardSekretariat summary={summary} />;
  }

  switch (role) {
    case "superadmin":
    case "admin":
      return <DashboardAdmin summary={summary} />;
    case "kabid":
      return <DashboardKabid summary={summary} />;
    case "kepala-badan":
      return <DashboardKepalaBadan summary={summary} />;
    default:
      return <DashboardSekretariat summary={summary} />;
  }
}