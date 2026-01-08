// apps/web/src/config/rbac/menuConfig.js

export const ROLE = {
  SUPERADMIN: "superadmin",
  ADMIN: "admin",
  OPERATOR: "operator",
  KABID: "kabid",
  SEKRETARIS: "sekretaris",
  KABAN: "kepala-badan",
};

export const MENU_GROUP_ID = {
  USER_MANAGEMENT: "user_management",
  SURAT_MASUK: "surat_masuk",
  SURAT_KELUAR: "surat_keluar",
  MASTER_DATA: "master_data",
};

export const MENU_CONFIG = [
  {
    groupId: "dashboard",
    title: "Dashboard",
    roles: [
      ROLE.SUPERADMIN,
      ROLE.ADMIN,
      ROLE.OPERATOR,
      ROLE.KABID,
      ROLE.SEKRETARIS,
      ROLE.KABAN,
    ],
    items: [
      {
        id: "dashboard.home",
        label: "Beranda Dashboard",
        href: "/dashboard/surat",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
    ],
  },
  // 1. Manajemen Pengguna
  {
    groupId: MENU_GROUP_ID.USER_MANAGEMENT,
    title: "Manajemen Pengguna",
    roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
    items: [
      {
        id: "role",
        label: "Role",
        href: "/dashboard/manajemen-pengguna/role",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "user",
        label: "User",
        href: "/dashboard/manajemen-pengguna/user",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "password",
        label: "Ubah Password",
        href: "/dashboard/manajemen-pengguna/ubah-password",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
    ],
  },
  // 2. Surat Masuk (Inbox)
  {
    groupId: MENU_GROUP_ID.SURAT_MASUK,
    title: "Surat Masuk",
    roles: [
      ROLE.SUPERADMIN,
      ROLE.ADMIN,
      ROLE.OPERATOR,
      ROLE.KABID,
      ROLE.SEKRETARIS,
      ROLE.KABAN,
    ],
    items: [
      {
        id: "sm.agenda",
        label: "Agenda Surat Masuk",
        href: "/dashboard/surat-masuk",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
      {
        id: "sm.disposisi",
        label: "Disposisi Surat Masuk",
        href: "/dashboard/disposisi",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.KABAN,
          ROLE.SEKRETARIS,
          ROLE.KABID,
        ],
      },
      {
        id: "sm.timeline",
        label: "Timeline & Log Surat Masuk",
        context: "surat-masuk",
        href: (ctx) => `/dashboard/surat-masuk/${ctx.suratMasukId}/timeline`,
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
      {
        id: "sm.lampiran",
        label: "Lampiran & Preview Surat Masuk",
        context: "surat-masuk",
        href: (ctx) => `/dashboard/surat-masuk/${ctx.suratMasukId}/lampiran`,
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
    ],
  },

  // 3. Surat Keluar (Outbox)
  {
    groupId: MENU_GROUP_ID.SURAT_KELUAR,
    title: "Surat Keluar",
    roles: [
      ROLE.SUPERADMIN,
      ROLE.ADMIN,
      ROLE.OPERATOR,
      ROLE.KABID,
      ROLE.SEKRETARIS,
      ROLE.KABAN,
    ],
    items: [
      {
        id: "sk.request",
        label: "Permintaan Nomor Surat",
        href: "/dashboard/surat-keluar/permintaan-nomor",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
      {
        id: "sk.penomoran",
        label: "Penomoran Surat Keluar",
        href: "/dashboard/surat-keluar/assign-nomor",
        roles: [ROLE.ADMIN, ROLE.SEKRETARIS, ROLE.KABAN],
      },
      {
        id: "sk.upload-final",
        label: "Upload Surat Final",
        href: "/dashboard/surat-keluar/upload-final",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
        ],
      },
      {
        id: "sk.histori-final",
        label: "Histori Upload Final",
        href: "/dashboard/surat-keluar/upload-final/histori",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
      {
        id: "sk.acc",
        label: "ACC Kepala Badan",
        href: "/dashboard/surat-keluar/acc",
        roles: [ROLE.KABAN, ROLE.ADMIN],
      },
      {
        id: "sk.tte",
        label: "Proses TTE",
        href: "/dashboard/surat-keluar/tte",
        roles: [ROLE.ADMIN, ROLE.SEKRETARIS, ROLE.KABAN],
      },
      {
        id: "sk.signed",
        label: "Surat di SIGNED",
        href: "/dashboard/surat-keluar/signed",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
      {
        id: "sk.arsip",
        label: "Arsip Surat Keluar",
        href: "/dashboard/surat-keluar/arsip",
        roles: [
          ROLE.SUPERADMIN,
          ROLE.ADMIN,
          ROLE.OPERATOR,
          ROLE.KABID,
          ROLE.SEKRETARIS,
          ROLE.KABAN,
        ],
      },
      {
        id: "sk.template",
        label: "Template Surat, QR, & Verifikasi Hash",
        href: "/dashboard/surat-keluar/template",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN, ROLE.SEKRETARIS, ROLE.KABAN],
      },
    ],
  },

  // 4. Master Data
  {
    groupId: MENU_GROUP_ID.MASTER_DATA,
    title: "Master Data",
    roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
    items: [
      {
        id: "md.unit",
        label: "Unit Kerja",
        href: "/dashboard/master-data/unit-kerja",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "md.klasifikasi",
        label: "Klasifikasi Surat",
        href: "/dashboard/master-data/surat-classifications",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "md.sifat",
        label: "Sifat Surat",
        href: "/dashboard/master-data/sifat-surat",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "md.pejabat",
        label: "Pejabat Penandatangan",
        href: "/dashboard/master-data/pejabat-penandatangan",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "md.jenis",
        label: "Jenis Surat",
        href: "/dashboard/master-data/jenis-surat",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "md.media",
        label: "Media Surat",
        href: "/dashboard/master/media-surat",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "md.status",
        label: "Status Surat",
        href: "/dashboard/master-data/status-surat",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
      {
        id: "md.audit",
        label: "Audit Log",
        href: "/dashboard/master-data/audit-log",
        roles: [ROLE.SUPERADMIN, ROLE.ADMIN],
      },
    ],
  },
];
