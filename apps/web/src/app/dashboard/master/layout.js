// apps/web/src/app/dashboard/master/layout.js
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { ROLE } from "@/config/rbac/menuConfig";

export default async function MasterLayout({ children }) {
  const session = await getServerSession();
  const roleSlug = session?.user?.role_slug || session?.user?.role || session?.user?.slug;

  if (![ROLE.SUPERADMIN, ROLE.ADMIN].includes(roleSlug)) {
    redirect("/dashboard/surat-masuk");
  }

  return <>{children}</>;
}
