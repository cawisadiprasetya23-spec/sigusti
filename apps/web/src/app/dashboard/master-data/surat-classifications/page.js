import SuratClassificationTable from "@/components/MasterData/SuratClassificationTable";

export default function Page() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Master Data Klasifikasi Surat</h1>
      <SuratClassificationTable />
    </div>
  );
}
