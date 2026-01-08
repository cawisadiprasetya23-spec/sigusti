import SuratMasukTimelinePage from "@/components/SuratMasukTimeline/SuratMasukTimelinePage";

export default function Page({ params }) {
  return <SuratMasukTimelinePage suratMasukId={params.id} />;
}