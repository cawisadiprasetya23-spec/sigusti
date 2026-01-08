import SuratMasukMonitoring from "@/components/SuratMasukMonitoring/SuratMasukMonitoring";

export default function MonitoringPage({ params }) {
  return <SuratMasukMonitoring suratMasukId={params.id} />;
}