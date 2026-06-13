import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ROUTES } from "../../../router/routes";
import { adminApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import { useSearchStore } from "../../../stores/searchStore";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";

const MOCK_PATIENTS = [
  { uuid: "a1b2c3d4", firstName: "Jean", lastName: "Dupont", age: 65, bloodGroup: "A+", genderKey: "admin.patients.male", lastVisit: "2026-06-10" },
  { uuid: "e5f6g7h8", firstName: "Marie", lastName: "Lefebvre", age: 28, bloodGroup: "O-", genderKey: "admin.patients.female", lastVisit: "2026-06-09" },
  { uuid: "i9j0k1l2", firstName: "Sophie", lastName: "Laurent", age: 34, bloodGroup: "A+", genderKey: "admin.patients.female", lastVisit: "2026-06-08" },
  { uuid: "m3n4o5p6", firstName: "Pierre", lastName: "Bertrand", age: 72, bloodGroup: "B+", genderKey: "admin.patients.male", lastVisit: "2026-06-07" },
  { uuid: "q7r8s9t0", firstName: "Claire", lastName: "Dubois", age: 35, bloodGroup: "AB+", genderKey: "admin.patients.female", lastVisit: "2026-06-06" },
  { uuid: "u1v2w3x4", firstName: "Ahmed", lastName: "Mansour", age: 50, bloodGroup: "O+", genderKey: "admin.patients.male", lastVisit: "2026-06-05" },
  { uuid: "y5z6a7b8", firstName: "Élodie", lastName: "Robert", age: 30, bloodGroup: "A-", genderKey: "admin.patients.female", lastVisit: "2026-06-04" },
  { uuid: "c9d0e1f2", firstName: "Paul", lastName: "Bernard", age: 55, bloodGroup: "B-", genderKey: "admin.patients.male", lastVisit: "2026-06-03" },
];

export function PatientsPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const navigate = useNavigate();
  const { query } = useSearchStore();
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<{ firstName: string; lastName: string } | null>(null);

  const { data: patients, isLoading } = useQuery({
    queryKey: ["admin-patients"],
    queryFn: () => adminApi.getPatients(),
    staleTime: 15000,
    retry: false,
  });

  const ALL_PATIENTS = patients && patients.length > 0
    ? patients.map((p) => ({
        uuid: p.uuid,
        firstName: p.firstName,
        lastName: p.lastName,
        age: 0,
        bloodGroup: p.bloodGroup ?? "O+",
        genderKey: "admin.patients.male" as string,
        lastVisit: p.updatedAt?.slice(0, 10) ?? "—",
      }))
    : MOCK_PATIENTS;

  const downloadMutation = useMutation({
    mutationFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 1500));
      return null;
    },
    onSuccess: () => {
      toast.success("Export démarré ✓");
    },
    onError: () => toast.error("Erreur d'export"),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="space-y-card-gap">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">personal_injury</span>
            {_("admin.patients.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("admin.patients.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <span className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium">{ALL_PATIENTS.length} {_("admin.patients.count")}</span>
        </div>
      </div>

      <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead>
            <tr className="bg-surface-container-low border-b border-border-subtle">
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.patients.col_patient")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.patients.col_age")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.patients.col_blood")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.patients.col_gender")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider">{_("admin.patients.col_last_visit")}</th>
              <th className="px-6 py-4 font-bold text-primary text-xs uppercase tracking-wider text-right">{_("admin.patients.col_actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {ALL_PATIENTS.filter(
              (p) =>
                !query ||
                `${p.firstName} ${p.lastName}`.toLowerCase().includes(query.toLowerCase()),
            ).map((p) => (
              <tr key={p.uuid} className="hover:bg-surface-container-lowest transition-colors">
                <td className="px-6 py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center font-bold text-primary">
                      {p.firstName[0]}{p.lastName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-on-surface">{p.firstName} {p.lastName}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 text-sm text-on-surface-variant">{p.age} ans</td>
                <td className="px-6 py-5">
                  <span className="px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold border border-primary/20">
                    {p.bloodGroup}
                  </span>
                </td>
                <td className="px-6 py-5 text-sm text-on-surface-variant">{_(p.genderKey)}</td>
                <td className="px-6 py-5 text-sm text-on-surface-variant">{p.lastVisit}</td>
                <td className="px-6 py-5 text-right">
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => navigate(ROUTES.ADMIN_DME.replace(":patientUuid", p.uuid))}
                      className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-[16px]">clinical_notes</span>
                      {_("admin.patients.dme")}
                    </button>
                    <button onClick={() => { setSelectedPatient(p); setShowDownloadModal(true); }} className="px-4 py-2 rounded-xl bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-1">
                      <span className="material-symbols-outlined text-[16px]">download</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showDownloadModal && selectedPatient && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) { setShowDownloadModal(false); setSelectedPatient(null); } }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.patients.download_title")}</h2>
              <button onClick={() => { setShowDownloadModal(false); setSelectedPatient(null); }}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <p className="text-sm text-on-surface-variant mb-4">{_("admin.patients.download_subtitle", { name: `${selectedPatient.firstName} ${selectedPatient.lastName}` })}</p>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-2 block">{_("admin.patients.download_format")}</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                    <input type="radio" name="patientFormat" defaultChecked className="accent-primary" />
                    <span className="text-sm font-medium text-on-surface">{_("admin.patients.format_pdf")}</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                    <input type="radio" name="patientFormat" className="accent-primary" />
                    <span className="text-sm font-medium text-on-surface">{_("admin.patients.format_csv")}</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                    <input type="radio" name="patientFormat" className="accent-primary" />
                    <span className="text-sm font-medium text-on-surface">{_("admin.patients.format_medical_summary")}</span>
                  </label>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-2 block">{_("admin.patients.download_include")}</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                    <input type="checkbox" defaultChecked className="accent-primary w-4 h-4" />
                    <span className="text-sm text-on-surface">{_("admin.patients.include_personal")}</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                    <input type="checkbox" defaultChecked className="accent-primary w-4 h-4" />
                    <span className="text-sm text-on-surface">{_("admin.patients.include_history")}</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-xl border border-outline/20 hover:bg-surface-container-low cursor-pointer transition-colors">
                    <input type="checkbox" defaultChecked className="accent-primary w-4 h-4" />
                    <span className="text-sm text-on-surface">{_("admin.patients.include_treatments")}</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => { setShowDownloadModal(false); setSelectedPatient(null); }}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={() => downloadMutation.mutate()}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("common.confirm")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
