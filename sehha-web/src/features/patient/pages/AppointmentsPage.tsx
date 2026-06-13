import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { patientApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import { formatAppointmentDate } from "../../../utils/formatters";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import type { Appointment } from "../../../types";

function getDays(_: (key: string) => string) {
  return [_("day.mon"), _("day.tue"), _("day.wed"), _("day.thu"), _("day.fri"), _("day.sat"), _("day.sun")];
}

function getMonths(_: (key: string) => string) {
  return [_("month.jan"), _("month.feb"), _("month.mar"), _("month.apr"), _("month.may"), _("month.jun"), _("month.jul"), _("month.aug"), _("month.sep"), _("month.oct"), _("month.nov"), _("month.dec")];
}

function getConsultationTypes(_: (key: string) => string) {
  return [
    { label: _("consult.tele"), icon: "videocam", desc: _("consult.tele_desc") },
    { label: _("consult.in_person"), icon: "person", desc: _("consult.in_person_desc"), recommended: true },
    { label: _("consult.home"), icon: "house", desc: _("consult.home_desc") },
  ];
}

const STATUS_COLORS: Record<string, string> = {
  upcoming: "bg-primary/10 text-primary",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  no_show: "bg-tertiary-container/10 text-tertiary-container",
};

function buildCalendarGrid(year: number, month: number) {
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startPad = (first.getDay() + 6) % 7;
  const cells: (number | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= last.getDate(); d++) cells.push(d);
  return cells;
}

export function AppointmentsPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();
  const today = new Date();
  const [tab, setTab] = useState<"list" | "book">("list");
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [selectedDoctorUuid, setSelectedDoctorUuid] = useState<string>("");
  const [showAIChat, setShowAIChat] = useState(false);

  const MONTHS = getMonths(_);
  const DAYS = getDays(_);
  const CONSULTATION_TYPES = getConsultationTypes(_);

  const { data: doctors, isLoading: loadingDoctors } = useQuery({
    queryKey: ["doctors"],
    queryFn: () => patientApi.getDoctors(),
    staleTime: 60000,
    retry: false,
  });

  const selectedDate = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;

  const { data: appointments, isLoading: loadingAppts } = useQuery({
    queryKey: ["appointments"],
    queryFn: () => patientApi.getAppointments(),
    staleTime: 10000,
  });

  const { data: slots, isLoading: loadingSlots } = useQuery({
    queryKey: ["slots", selectedDate, selectedDoctorUuid],
    queryFn: () => patientApi.getAppointmentSlots({ doctorUuid: selectedDoctorUuid || undefined, date: selectedDate }),
    enabled: tab === "book",
    staleTime: 30000,
  });

  const { mutate: create, isPending: isCreating } = useMutation({
    mutationFn: (datetime: string) => patientApi.createAppointment({ doctorUuid: selectedDoctorUuid, datetime }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["slots"] });
      setSelectedSlot(null);
      setTab("list");
    },
  });

  const { mutate: cancel } = useMutation({
    mutationFn: (uuid: string) => patientApi.cancelAppointment(uuid),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });

  const grouped = slots?.filter((s) => s.datetime.slice(0, 10) === selectedDate && s.available) ?? [];
  const upcoming = appointments?.filter((a) => a.status === "upcoming") ?? [];
  const past = appointments?.filter((a) => a.status !== "upcoming") ?? [];
  const calendar = buildCalendarGrid(calYear, calMonth);

  return (
    <div className="h-full flex flex-col gap-card-gap overflow-hidden">

      {/* Header */}
      <div className="flex-none">
        <h1 className="text-headline-md text-primary">{_("appt.title")}</h1>
        <p className="text-body-md text-on-surface-variant mt-1">{_("appt.subtitle")}</p>
      </div>

      {/* Tabs */}
      <div className="flex-none flex border-b border-border-subtle">
        <button onClick={() => setTab("list")}
          className={`flex-1 pb-3 text-center text-caption font-semibold transition-all tracking-wide ${tab === "list" ? "text-primary border-b-2 border-primary" : "text-on-surface-variant"}`}>
          {_("appt.my_apts")}
        </button>
        <button onClick={() => setTab("book")}
          className={`flex-1 pb-3 text-center text-caption font-semibold transition-all tracking-wide ${tab === "book" ? "text-primary border-b-2 border-primary" : "text-on-surface-variant"}`}>
          {_("appt.book")}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-h-0 overflow-auto">
        {tab === "list" && (
          <div className="space-y-card-gap">
            {loadingAppts ? (
              <div className="flex items-center justify-center gap-2.5 py-14">
                <Spinner size="sm" />
                <span className="text-body-md text-on-surface-variant">{_("appt.loading")}</span>
              </div>
            ) : upcoming.length > 0 ? (
              <>
                <h3 className="text-caption text-on-surface-variant font-bold uppercase tracking-wider">{_("appt.upcoming_section")} ({upcoming.length})</h3>
                <div className="space-y-3">
                  {upcoming.map((apt) => <AppointmentCard key={apt.uuid} appointment={apt} onCancel={cancel} _={_} />)}
                </div>
              </>
            ) : (
              <div className="text-center py-14">
                <div className="w-16 h-16 rounded-2xl bg-surface-container-low flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-4xl text-on-surface-variant/30" style={{ fontVariationSettings: "'FILL' 0" }}>event_busy</span>
                </div>
                <p className="text-body-md text-on-surface-variant mt-3 font-semibold">{_("appt.no_upcoming")}</p>
                <p className="text-caption text-on-surface-variant/60 mt-0.5">{_("appt.calendar_free")}</p>
                <button onClick={() => setTab("book")}
                  className="mt-5 h-11 px-6 rounded-full bg-primary text-white text-sm font-bold hover:opacity-85 transition-all shadow-sm active:scale-[0.97]">
                  {_("appt.book")}
                </button>
              </div>
            )}
            {past.length > 0 && (
              <>
                <h3 className="text-caption text-on-surface-variant font-bold uppercase tracking-wider pt-3">{_("appt.past_section")} ({past.length})</h3>
                <div className="space-y-3">
                  {past.map((apt) => <AppointmentCard key={apt.uuid} appointment={apt} _={_} />)}
                </div>
              </>
            )}
          </div>
        )}

        {tab === "book" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-card-gap">
            <div className="lg:col-span-5 flex flex-col gap-card-gap">
              <div className="bg-primary rounded-3xl p-5 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 opacity-15">
                  <span className="material-symbols-outlined text-5xl text-white" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
                </div>
                <div className="relative z-10">
                  <h3 className="text-headline-sm text-white mb-1.5">{_("home.recommended_doctor_banner")}</h3>
                  <p className="text-on-primary-container text-body-md opacity-85">
                    {_("home.rec_banner_desc")}
                  </p>
                </div>
              </div>

              <div className="bg-surface-white p-5 rounded-3xl shadow-sm border border-border-subtle">
                <label className="text-caption text-primary uppercase tracking-wider font-semibold mb-3.5 block">{_("appt.select_specialist")}</label>
                <div className="relative group">
                  <select value={selectedDoctorUuid} onChange={(e) => { setSelectedDoctorUuid(e.target.value); setSelectedSlot(null); }}
                    className="w-full h-12 pl-10 pr-9 rounded-xl bg-surface border-border-subtle focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all appearance-none text-body-md">
                    <option value="">{loadingDoctors ? _("appt.loading") : _("appt.select_doctor")}</option>
                    {doctors?.map((d) => (
                      <option key={d.uuid} value={d.uuid}>{d.firstName} {d.lastName} — {d.specialty || ""}</option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-primary text-lg">medical_services</span>
                  <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-outline group-focus-within:rotate-180 transition-transform">keyboard_arrow_down</span>
                </div>
                {doctors?.filter((d) => d.uuid === selectedDoctorUuid).map((doc) => (
                  <div key={doc.uuid} className="mt-4 flex items-start gap-3.5 p-3.5 rounded-xl bg-surface-container-low">
                    <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-primary text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
                    </div>
                    <div>
                      <p className="font-bold text-on-surface text-sm">{doc.firstName} {doc.lastName}</p>
                      <p className="text-caption text-on-surface-variant">{doc.specialty}</p>
                      {doc.yearsExperience != null && (
                        <p className="text-caption text-on-surface-variant">{doc.yearsExperience} ans d'expérience</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-surface-container-low p-5 rounded-3xl border border-border-subtle">
                <h3 className="text-headline-sm text-text-primary mb-1.5">{_("appt.need_help")}</h3>
                <p className="text-body-md text-on-surface-variant mb-3.5">
                  {_("appt.need_help_desc")}
                </p>
                <button onClick={() => setShowAIChat(true)} className="bg-surface-white text-primary px-5 py-2.5 rounded-full text-caption font-semibold border border-border-subtle hover:shadow-sm transition-all flex items-center gap-2 active:scale-[0.97]">
                  {_("appt.launch_ai")} <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-card-gap">
              <div className="bg-surface-white p-5 rounded-3xl shadow-sm border border-border-subtle">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-headline-sm text-primary">{MONTHS[calMonth]} {calYear}</h3>
                  <div className="flex gap-1.5">
                    <button onClick={() => { const d = new Date(calYear, calMonth - 1, 1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()); }}
                      className="p-1.5 rounded-full border border-border-subtle hover:bg-surface-container-low transition-colors active:scale-95">
                      <span className="material-symbols-outlined text-lg">chevron_left</span>
                    </button>
                    <button onClick={() => { const d = new Date(calYear, calMonth + 1, 1); setCalYear(d.getFullYear()); setCalMonth(d.getMonth()); }}
                      className="p-1.5 rounded-full border border-border-subtle hover:bg-surface-container-low transition-colors active:scale-95">
                      <span className="material-symbols-outlined text-lg">chevron_right</span>
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {DAYS.map((d) => (
                    <div key={d} className="text-caption text-outline py-1.5">{d}</div>
                  ))}
                  {calendar.map((d, i) =>
                    d === null ? <div key={`e-${i}`} /> : (
                      <button key={d} onClick={() => { setSelectedDay(d); setSelectedSlot(null); }}
                        className={`py-1.5 rounded-xl text-sm transition-all active:scale-95 ${d === selectedDay ? "bg-primary text-on-primary font-bold shadow-sm" : "hover:bg-primary-container/10"}`}>
                        {d}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="bg-surface-white p-5 rounded-3xl shadow-sm border border-border-subtle">
                <div className="flex items-center gap-1.5 mb-4">
                  <span className="material-symbols-outlined text-primary">schedule</span>
                  <h3 className="text-headline-sm text-primary">{_("appt.available_slots")}</h3>
                </div>
                {loadingSlots ? (
                  <div className="flex items-center justify-center gap-2.5 py-8">
                    <Spinner size="sm" />
                    <span className="text-body-md text-on-surface-variant">{_("appt.loading")}</span>
                  </div>
                ) : grouped.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {grouped.map((slot) => {
                      const time = slot.datetime.slice(11, 16);
                      const sel = selectedSlot === slot.datetime;
                      return (
                        <button key={slot.datetime} onClick={() => setSelectedSlot(sel ? null : slot.datetime)}
                          className={`py-2.5 px-3 rounded-xl text-sm transition-all active:scale-95 ${
                            sel
                              ? "bg-primary/5 border-2 border-primary text-primary font-bold"
                              : "border border-border-subtle hover:border-primary hover:bg-primary/5 font-semibold text-primary"
                          }`}>
                          {time}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 rounded-xl bg-surface-container-low flex items-center justify-center mx-auto">
                      <span className="material-symbols-outlined text-3xl text-on-surface-variant/30" style={{ fontVariationSettings: "'FILL' 0" }}>event_busy</span>
                    </div>
                    <p className="text-body-md text-on-surface-variant mt-2.5 font-medium">{_("appt.no_slots")}</p>
                    <p className="text-caption text-on-surface-variant/60 mt-0.5">{_("appt.try_other_date")}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {CONSULTATION_TYPES.map((ct) => (
                  <div key={ct.label}
                    className={`p-4 rounded-2xl border-2 flex flex-col gap-2.5 transition-all ${
                      ct.recommended ? "bg-surface-white border-primary-container" : "bg-surface-container-low border-border-subtle"
                    }`}>
                    {ct.recommended && (
                      <span className="self-start bg-primary text-on-primary text-[10px] px-2 py-0.5 rounded-full font-bold">{_("appt.recommended")}</span>
                    )}
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${
                      ct.recommended ? "bg-primary-container text-on-primary-container" : "bg-surface-white text-primary"
                    }`}>
                      <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{ct.icon}</span>
                    </div>
                    <h4 className="text-sm font-bold text-on-surface">{ct.label}</h4>
                    <p className="text-caption text-on-surface-variant">{ct.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col items-center gap-3.5">
                <button disabled={!selectedSlot || isCreating} onClick={() => selectedSlot && create(selectedSlot)}
                  className="w-full bg-primary text-white py-3.5 rounded-full text-sm font-bold shadow-sm hover:opacity-85 active:scale-[0.97] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                  {isCreating ? <><Spinner size="sm" /> {_("appt.booking")}</> : _("appt.confirm_btn")}
                </button>
                <p className="text-caption text-outline flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">lock</span>
                  {_("appt.secure_payment")}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* AI Chat Modal */}
      {showAIChat && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-5"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAIChat(false); }}>
          <div className="bg-surface-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm">Assistant IA Sehha</h2>
              <button onClick={() => setShowAIChat(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">
                close
              </button>
            </div>
            <p className="text-body-md text-on-surface-variant">Fonctionnalité à venir</p>
          </div>
        </div>
      )}
    </div>
  );
}

function AppointmentCard({ appointment, onCancel, _ }: { appointment: Appointment; onCancel?: (uuid: string) => void; _: (key: string) => string }) {
  const [cancelling, setCancelling] = useState(false);

  const STATUS_LABELS: Record<string, string> = {
    upcoming: _("status.upcoming"), completed: _("status.completed"), cancelled: _("status.cancelled"), no_show: _("status.no_show"),
  };

  return (
    <div className="bg-surface-white rounded-3xl p-5 shadow-sm border border-border-subtle hover:shadow-md transition-shadow flex flex-col md:flex-row gap-4 items-start">
      <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
        <span className="material-symbols-outlined text-primary text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
      </div>
      <div className="flex-1 min-w-0 space-y-2.5">
        <div className="flex items-start justify-between gap-2.5">
          <div>
            <p className="font-bold text-on-surface text-sm">{appointment.doctorName}</p>
            <p className="text-body-md text-on-surface-variant">{appointment.specialty}</p>
          </div>
          <span className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-bold ${STATUS_COLORS[appointment.status]}`}>
            {STATUS_LABELS[appointment.status]}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3.5 pt-2.5 border-t border-border-subtle">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-primary text-base">calendar_today</span>
            <span className="text-caption text-on-surface font-medium">{formatAppointmentDate(appointment.datetime)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-primary text-base">location_on</span>
            <span className="text-caption text-on-surface font-medium">{appointment.location}</span>
          </div>
        </div>
        {appointment.status === "upcoming" && onCancel && (
          <button onClick={() => { setCancelling(true); onCancel(appointment.uuid); }} disabled={cancelling}
            className="h-8 px-4 rounded-full bg-error-container/30 text-error text-[11px] font-bold hover:bg-error-container/50 transition-all disabled:opacity-50 active:scale-[0.97]">
            {cancelling ? _("appt.cancelling") : _("appt.cancel")}
          </button>
        )}
      </div>
    </div>
  );
}
