import PdfViewer from "@/components/Viewer/PdfViewer";

export default async function LampiranPage({ params }) {
  const { id } = params;

  // Pastikan ID valid
  if (!id) {
    return (
      <div className="p-3">
        <h5 className="text-danger">ID surat tidak ditemukan.</h5>
      </div>
    );
  }

  // Fetch detail surat masuk
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/surat-masuk/${id}`,
    { cache: "no-store" }
  );

  if (!res.ok) {
    return (
      <div className="p-3">
        <h5 className="text-danger">Gagal memuat lampiran surat masuk.</h5>
      </div>
    );
  }

  const json = await res.json();
  const data = json.data || {};

  const lampiran = data.lampiran || [];

  return (
    <div className="p-3">
      <h4 className="mb-3">Lampiran Surat Masuk #{id}</h4>

      {lampiran.length === 0 && (
        <p className="text-muted">Tidak ada lampiran untuk surat ini.</p>
      )}

      {lampiran.map((file, index) => (
        <div key={index} className="mb-4">
          <PdfViewer url={file.url} />
        </div>
      ))}
    </div>
  );
}
