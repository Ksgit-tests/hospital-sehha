import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { patientApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";

function getStatusMeta(_: (key: string) => string) {
  return {
    en_attente_validation: { label: _("status.pending"), dot: "bg-yellow-400", bg: "bg-yellow-50 text-yellow-700" },
    valid\u00e9: { label: _("status.validated"), dot: "bg-green-500", bg: "bg-green-50 text-green-700" },
    rejet\u00e9: { label: _("status.rejected"), dot: "bg-red-500", bg: "bg-red-50 text-red-700" },
  };
}

export function DocumentsPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const location = useLocation();
  const qc = useQueryClient();
  const [tab, setTab] = useState<"docs" | "ords">((location.state as { filter?: string })?.filter === "prescriptions" ? "ords" : "docs");
  const [dragOver, setDragOver] = useState(false);
  const [search, setSearch] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const STATUS_META = getStatusMeta(_);

  const { data: docs, isLoading } = useQuery({
    queryKey: ["documents"],
    queryFn: () => patientApi.getDocuments(),
    staleTime: 15000,
  });

  const { mutate: upload, isPending: isUploading } = useMutation({
    mutationFn: (f: File) => patientApi.uploadDocument({ file: f }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }),
  });

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) upload(file);
  }, [upload]);

  const filteredDocs = docs?.filter((d) =>
    search ? d.title.toLowerCase().includes(search.toLowerCase()) : true
  );

  return (
    <div className="h-full flex flex-col gap-card-gap overflow-hidden">

      {/* Header */}
      <div className="flex-none">
        <h1 className="text-headline-md text-text-primary">{_("doc.title")}</h1>
        <p className="text-body-md text-on-surface-variant mt-1">{_("doc.subtitle")}</p>
      </div>

      {/* Tabs */}
      <div className="flex-none flex border-b border-border-subtle">
        <button onClick={() => setTab("docs")}
          className={`flex-1 pb-3 text-center text-caption font-semibold transition-all tracking-wide ${tab === "docs" ? "text-primary border-b-2 border-primary" : "text-on-surface-variant"}`}>
          {_("doc.my_docs")}
        </button>
        <button onClick={() => setTab("ords")}
          className={`flex-1 pb-3 text-center text-caption font-semibold transition-all tracking-wide ${tab === "ords" ? "text-primary border-b-2 border-primary" : "text-on-surface-variant"}`}>
          {_("doc.prescriptions")}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-auto space-y-card-gap">
        {/* Search */}
        <div className="relative flex-none">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-lg">search</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 h-11 bg-surface-white border border-border-subtle rounded-xl focus:outline-none focus:ring-2 focus:ring-surface-tint/20 transition-shadow text-body-md"
            placeholder={_("doc.search")} type="text" />
        </div>

        {/* Upload zone */}
        <div onDragOver={(e) => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`relative overflow-hidden rounded-3xl border-2 border-dashed p-6 text-center cursor-pointer transition-all ${
            dragOver ? "border-primary bg-primary/[0.04] scale-[1.01]" : "border-border-subtle bg-surface hover:border-primary/40"
          }`}>
          <input ref={fileRef} type="file" hidden accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) { upload(f); e.target.value = ""; } }} />
          {isUploading ? (
            <div className="flex flex-col items-center gap-2.5 py-2">
              <Spinner size="sm" />
              <span className="text-sm font-medium text-primary">{_("doc.uploading")}</span>
            </div>
          ) : (
            <>
              <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex items-center justify-center mx-auto mb-3">
                <span className="material-symbols-outlined text-4xl text-primary/40" style={{ fontVariationSettings: "'FILL' 1" }}>cloud_upload</span>
              </div>
              <p className="text-body-md font-bold text-on-surface">{_("doc.drop_here")}</p>
              <p className="text-caption text-on-surface-variant/70 mt-0.5">{_("doc.click_browse")}</p>
              <span className="inline-block mt-3.5 h-9 px-5 rounded-full bg-primary text-white text-xs font-bold leading-9 hover:opacity-85 transition-all shadow-sm active:scale-[0.97]">
                {_("doc.choose_file")}
              </span>
            </>
          )}
        </div>

        {tab === "docs" && (
          <div className="space-y-3">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2.5 py-14">
                <Spinner size="sm" />
                <span className="text-body-md text-on-surface-variant">{_("home.loading")}</span>
              </div>
            ) : filteredDocs && filteredDocs.length > 0 ? (
              filteredDocs.map((doc) => {
                const sm = STATUS_META[doc.status] ?? { label: doc.status, dot: "bg-gray-400", bg: "bg-gray-50 text-gray-700" };
                return (
                  <div key={doc.uuid}
                    className="bg-surface-white p-4 rounded-2xl shadow-sm border border-transparent hover:border-surface-tint/20 hover:-translate-y-0.5 transition-all flex items-center justify-between group">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-surface-container-low flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                          {doc.type === "prescription" ? "prescriptions" : doc.type === "lab_result" ? "science" : "description"}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-text-primary">{doc.title}</h3>
                        <div className="flex items-center gap-1.5 text-caption text-on-surface-variant mt-0.5">
                          <span>{doc.uploadedAt}</span>
                          <span className="w-1 h-1 rounded-full bg-outline-variant" />
                          <span className={`inline-flex items-center gap-1 ${sm.bg} px-2 py-0.5 rounded-full text-[10px] font-bold`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${sm.dot}`} />
                            {sm.label}
                          </span>
                        </div>
                      </div>
                    </div>
                    {doc.fileUrl && (
                      <a href={doc.fileUrl} target="_blank" rel="noreferrer"
                        className="flex flex-col items-center gap-1 text-primary hover:text-primary-container transition-colors">
                        <span className="material-symbols-outlined">download</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider">PDF</span>
                      </a>
                    )}
                  </div>
                );
              })
            ) : search ? (
              <div className="text-center py-14">
                <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant/30" style={{ fontVariationSettings: "'FILL' 0" }}>search_off</span>
                </div>
                <p className="text-body-md text-on-surface-variant mt-3 font-semibold">{_("doc.no_results")}</p>
                <p className="text-caption text-on-surface-variant/60 mt-0.5">{_("doc.try_other")}</p>
              </div>
            ) : (
              <div className="text-center py-14">
                <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant/30" style={{ fontVariationSettings: "'FILL' 0" }}>folder_open</span>
                </div>
                <p className="text-body-md text-on-surface-variant mt-3 font-semibold">{_("doc.no_docs")}</p>
                <p className="text-caption text-on-surface-variant/60 mt-0.5">{_("doc.drop_here")}</p>
              </div>
            )}
          </div>
        )}

        {tab === "ords" && (
          <div className="text-center py-14">
            <div className="w-14 h-14 rounded-2xl bg-surface-container-low flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl text-on-surface-variant/30" style={{ fontVariationSettings: "'FILL' 0" }}>prescriptions</span>
            </div>
            <p className="text-body-md text-on-surface-variant mt-3 font-semibold">{_("doc.no_prescriptions")}</p>
            <p className="text-caption text-on-surface-variant/60 mt-0.5">{_("doc.try_other")}</p>
          </div>
        )}
      </div>
    </div>
  );
}
