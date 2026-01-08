// components/SuratMasuk/SuratMasukFormSchema.ts
import * as Yup from "yup";

export const SuratMasukFormSchema = Yup.object().shape({
  nomor_agenda: Yup.string()
    .required("Nomor agenda wajib diisi")
    .max(100, "Maksimal 100 karakter"),
  tanggal_terima: Yup.string()
    .required("Tanggal terima wajib diisi"),
  nomor_surat: Yup.string()
    .required("Nomor surat wajib diisi")
    .max(100, "Maksimal 100 karakter"),
  asal_surat: Yup.string()
    .required("Asal surat wajib diisi")
    .max(255, "Maksimal 255 karakter"),
  perihal: Yup.string()
    .required("Perihal wajib diisi")
    .max(1000, "Maksimal 1000 karakter"),
  unit_tujuan: Yup.string()
    .nullable()
    .max(255, "Maksimal 255 karakter"),
});

export type SuratMasukFormValues = Yup.InferType<
  typeof SuratMasukFormSchema
>;
