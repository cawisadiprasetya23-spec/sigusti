//D:\surat-menyurat-monorepo\apps\api\repositories\suratMasuk.repository.js
import pool from "../db.js";

export async function getStats({ unitTujuanId } = {}) {
  const hasUnit = unitTujuanId !== undefined && unitTujuanId !== null;
  const whereSql = hasUnit
    ? "WHERE sm.status_surat_id <> 5 AND sm.unit_tujuan_id = ?"
    : "WHERE sm.status_surat_id <> 5";
  const params = hasUnit ? [unitTujuanId] : [];

  const [rowsState] = await pool.query(
    `
    SELECT sm.disposisi_state, COUNT(*) AS total
    FROM surat_masuk sm
    ${whereSql}
    GROUP BY sm.disposisi_state
  `,
    params
  );

  const [rowsMonthly] = await pool.query(
    `
    SELECT DATE_FORMAT(sm.tanggal_terima, '%Y-%m') AS period, COUNT(*) AS total
    FROM surat_masuk sm
    ${whereSql}
    GROUP BY DATE_FORMAT(sm.tanggal_terima, '%Y-%m')
    ORDER BY period DESC
    LIMIT 12
  `,
    params
  );

  const [rowsTotal] = await pool.query(
    `
    SELECT COUNT(*) AS total
    FROM surat_masuk sm
    ${whereSql}
  `,
    params
  );

  return {
    total: rowsTotal?.[0]?.total || 0,
    byState: rowsState,
    byMonth: rowsMonthly,
  };
}

export async function getNextAgendaNumber(year) {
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
  return rows?.[0]?.nomor_agenda || null;
}

export async function list({ whereSql, params, limit, offset }) {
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
    ${whereSql}
    ORDER BY sm.tanggal_terima DESC, sm.id DESC
    LIMIT ? OFFSET ?
    `,
    [...params, limit, offset]
  );
  return rows;
}

export async function count({ whereSql, params }) {
  const [rows] = await pool.query(
    `
    SELECT COUNT(*) AS total
    FROM surat_masuk sm
    ${whereSql}
    `,
    params
  );
  return rows?.[0]?.total || 0;
}

export async function getById(id) {
  const [rows] = await pool.query(
    `
    SELECT sm.*, sc.code AS classification_code
    FROM surat_masuk sm
    LEFT JOIN surat_classifications sc ON sm.klasifikasi_id = sc.id
    WHERE sm.id = ? AND sm.status_surat_id <> 5
    LIMIT 1
    `,
    [id]
  );
  return rows[0] || null;
}

export async function create(payload) {
  const [result] = await pool.query(
    `
    INSERT INTO surat_masuk (
      nomor_agenda, tanggal_terima, tanggal_surat, nomor_surat, asal_surat, perihal,
      jenis_surat_id, media_surat_id, sifat_surat_id, klasifikasi_id, unit_tujuan_id,
      status_surat_id, lampiran, file_surat
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    [
      payload.nomor_agenda,
      payload.tanggal_terima,
      payload.tanggal_surat,
      payload.nomor_surat,
      payload.asal_surat,
      payload.perihal,
      payload.jenis_surat_id,
      payload.media_surat_id,
      payload.sifat_surat_id,
      payload.klasifikasi_id,
      payload.unit_tujuan_id,
      payload.status_surat_id,
      payload.lampiran,
      payload.file_surat,
    ]
  );
  return result.insertId;
}

export async function update(id, payload) {
  await pool.query(
    `
    UPDATE surat_masuk SET
      nomor_agenda = ?, tanggal_terima = ?, tanggal_surat = ?, nomor_surat = ?, asal_surat = ?, perihal = ?,
      jenis_surat_id = ?, media_surat_id = ?, sifat_surat_id = ?, klasifikasi_id = ?, unit_tujuan_id = ?,
      status_surat_id = ?, lampiran = ?, file_surat = COALESCE(?, file_surat)
    WHERE id = ? AND status_surat_id <> 5
    `,
    [
      payload.nomor_agenda,
      payload.tanggal_terima,
      payload.tanggal_surat,
      payload.nomor_surat,
      payload.asal_surat,
      payload.perihal,
      payload.jenis_surat_id,
      payload.media_surat_id,
      payload.sifat_surat_id,
      payload.klasifikasi_id,
      payload.unit_tujuan_id,
      payload.status_surat_id,
      payload.lampiran,
      payload.file_surat,
      id,
    ]
  );
}

export async function softDelete(id) {
  await pool.query("UPDATE surat_masuk SET status_surat_id = 5 WHERE id = ?", [id]);
}