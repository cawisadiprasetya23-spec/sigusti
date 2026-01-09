// apps/api/repositories/suratMasuk.repository.js
// Database queries for surat masuk
import pool from "../db.js";

/**
 * Get list of surat masuk with pagination and filters
 */
export async function list({ state, search, page, limit }) {
  const params = [];
  const countParams = [];
  
  let where = "WHERE sm.status_surat_id <> 5";

  if (state && state !== "all") {
    where += " AND sm.disposisi_state = ?";
    params.push(state);
    countParams.push(state);
  }

  if (search && search.trim() !== "") {
    where += " AND (sm.nomor_surat LIKE ? OR sm.asal_surat LIKE ? OR sm.perihal LIKE ?)";
    const like = `%${search}%`;
    params.push(like, like, like);
    countParams.push(like, like, like);
  }

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM surat_masuk sm ${where}`,
    countParams
  );

  const total = countRows[0]?.total || 0;

  const [rows] = await pool.query(
    `
    SELECT sm.*, 
      js.name AS jenis_name,
      ms.name AS media_name,
      ss.name AS sifat_name,
      sc.title AS klasifikasi_name,
      u.name AS unit_name,
      st.name AS status_name
    FROM surat_masuk sm
    LEFT JOIN jenis_surat js ON js.id = sm.jenis_surat_id
    LEFT JOIN media_surat ms ON ms.id = sm.media_surat_id
    LEFT JOIN sifat_surat ss ON ss.id = sm.sifat_surat_id
    LEFT JOIN surat_classifications sc ON sc.id = sm.klasifikasi_id
    LEFT JOIN units u ON u.id = sm.unit_tujuan_id
    LEFT JOIN status_surat st ON st.id = sm.status_surat_id
    ${where}
    ORDER BY sm.tanggal_terima DESC, sm.id DESC
    LIMIT ? OFFSET ?
    `,
    [...params, limit, (page - 1) * limit]
  );

  return { rows, total };
}

/**
 * Get detail of a surat masuk by ID
 */
export async function getById(id) {
  const [rows] = await pool.query(
    `
    SELECT sm.*, sc.code AS classification_code
    FROM surat_masuk sm
    LEFT JOIN surat_classifications sc ON sm.klasifikasi_id = sc.id
    WHERE sm.id = ?
    `,
    [id]
  );
  return rows[0] || null;
}

/**
 * Create new surat masuk
 */
export async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO surat_masuk (
      nomor_agenda, tanggal_terima, tanggal_surat, nomor_surat, asal_surat, perihal,
      jenis_surat_id, media_surat_id, sifat_surat_id, klasifikasi_id, unit_tujuan_id,
      status_surat_id, lampiran, file_surat
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.nomor_agenda,
      data.tanggal_terima,
      data.tanggal_surat,
      data.nomor_surat,
      data.asal_surat,
      data.perihal,
      data.jenis_surat_id,
      data.media_surat_id,
      data.sifat_surat_id,
      data.klasifikasi_id,
      data.unit_tujuan_id,
      data.status_surat_id ?? 1,
      data.lampiran,
      data.file_surat,
    ]
  );
  return result.insertId;
}

/**
 * Update surat masuk
 */
export async function update(id, data) {
  const [result] = await pool.query(
    `UPDATE surat_masuk SET
      nomor_agenda = ?, tanggal_terima = ?, tanggal_surat = ?, nomor_surat = ?, 
      asal_surat = ?, perihal = ?, jenis_surat_id = ?, media_surat_id = ?, 
      sifat_surat_id = ?, klasifikasi_id = ?, unit_tujuan_id = ?,
      status_surat_id = ?, lampiran = ?, file_surat = COALESCE(?, file_surat)
    WHERE id = ?`,
    [
      data.nomor_agenda,
      data.tanggal_terima,
      data.tanggal_surat,
      data.nomor_surat,
      data.asal_surat,
      data.perihal,
      data.jenis_surat_id,
      data.media_surat_id,
      data.sifat_surat_id,
      data.klasifikasi_id,
      data.unit_tujuan_id,
      data.status_surat_id ?? 1,
      data.lampiran,
      data.file_surat,
      id,
    ]
  );
  return result.affectedRows;
}

/**
 * Soft delete surat masuk (set status_surat_id = 5)
 */
export async function softDelete(id) {
  const [result] = await pool.query(
    "UPDATE surat_masuk SET status_surat_id = 5 WHERE id = ?",
    [id]
  );
  return result.affectedRows;
}

/**
 * Get stats for surat masuk
 */
export async function getStats() {
  const [rowsState] = await pool.query(`
    SELECT 
      sm.disposisi_state,
      COUNT(*) AS total
    FROM surat_masuk sm
    WHERE sm.status_surat_id <> 5
    GROUP BY sm.disposisi_state
  `);

  const [rowsMonthly] = await pool.query(`
    SELECT 
      DATE_FORMAT(sm.tanggal_terima, '%Y-%m') AS period,
      COUNT(*) AS total
    FROM surat_masuk sm
    WHERE sm.status_surat_id <> 5
    GROUP BY DATE_FORMAT(sm.tanggal_terima, '%Y-%m')
    ORDER BY period DESC
    LIMIT 12
  `);

  const [rowsTotal] = await pool.query(`
    SELECT COUNT(*) AS total
    FROM surat_masuk sm
    WHERE sm.status_surat_id <> 5
  `);

  return {
    total: rowsTotal[0]?.total || 0,
    byState: rowsState,
    byMonth: rowsMonthly,
  };
}

/**
 * Get export data
 */
export async function getExportData({ state, search }) {
  const params = [];
  let where = "WHERE sm.status_surat_id <> 5";

  if (state && state !== "all") {
    where += " AND sm.disposisi_state = ?";
    params.push(state);
  }

  if (search && search.trim() !== "") {
    where += " AND (sm.nomor_surat LIKE ? OR sm.asal_surat LIKE ? OR sm.perihal LIKE ?)";
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const [rows] = await pool.query(
    `
    SELECT 
      sm.id,
      sm.nomor_agenda,
      sm.tanggal_terima,
      sm.nomor_surat,
      sm.asal_surat,
      sm.perihal,
      sm.disposisi_state,
      u.name AS unit_name
    FROM surat_masuk sm
    LEFT JOIN units u ON u.id = sm.unit_tujuan_id
    ${where}
    ORDER BY sm.tanggal_terima DESC, sm.id DESC
    `,
    params
  );

  return rows;
}

/**
 * Get next agenda number
 */
export async function getNextAgenda(year) {
  const [rows] = await pool.query(
    `
    SELECT nomor_agenda
    FROM surat_masuk
    WHERE nomor_agenda LIKE ?
    ORDER BY id DESC
    LIMIT 1
    `,
    [`%/${year}`]
  );

  let next = 1;

  if (rows.length && rows[0].nomor_agenda) {
    const prefix = String(rows[0].nomor_agenda).split("/")[0];
    const current = parseInt(prefix, 10);
    if (!Number.isNaN(current)) next = current + 1;
  }

  return String(next).padStart(4, "0") + `/BKPSDM/${year}`;
}
