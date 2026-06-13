import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../../stores/authStore";
import { patientApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import { formatAppointmentDate } from "../../../utils/formatters";
import { ROUTES } from "../../../router/routes";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import type { Patient } from "../../../types";

const SOS_NUMBERS = [
  { label: "SAMU", key: "home.samu", number: "15", icon: "ambulance" },
  { label: "Pompiers", key: "home.pompiers", number: "18", icon: "local_fire_department" },
  { label: "Police", key: "home.police", number: "17", icon: "local_police" },
] as const;

export function HomePage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const patient = user as Patient | null;
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);

  const [sosOpen, setSosOpen] = useState(false);
  const [apptOpen, setApptOpen] = useState(false);

  const { data: appointments, isLoading } = useQuery({
    queryKey: ["next-appointment"],
    queryFn: () => patientApi.getAppointments({ status: "upcoming", limit: 1 }),
    retry: false,
    staleTime: 30000,
  });

  const nextAppointment = appointments?.[0];
  const weight = patient?.weight;
  const height = patient?.height;
  const bloodGroup = patient?.bloodGroup;
  const allergies = patient?.allergies;

  return (
    <div className="h-full flex flex-col gap-card-gap overflow-hidden">

      {/* Sehha AI Hero */}
      <section className="relative overflow-hidden rounded-3xl px-5 sm:px-8 py-6 sm:py-7 flex-none glass-card shadow-sm greeting-anim">
        <div className="absolute -top-20 -right-20 w-52 h-52 bg-primary/10 rounded-full blur-3xl ai-pulse" />
        <div className="relative z-10 flex items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-primary-container rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px] text-on-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>neurology</span>
              </div>
              <span className="text-label-md text-primary font-bold tracking-wide">{_("home.sehha_title")}</span>
            </div>
            <h1 className="text-headline-sm text-text-primary leading-tight">
              {_("hero.greeting_hello")}{user?.firstName ? ` ${user.firstName}` : ""},
              <br />{_("hero.greeting_body")}
            </h1>
            <p className="text-body-md text-on-surface-variant">
              {_("hero.desc")}
            </p>
            <button onClick={() => navigate(ROUTES.PATIENT_TRIAGE)}
              className="bg-primary text-white px-7 py-3 rounded-full text-label-md font-bold hover:opacity-85 transition-all flex items-center gap-2 active:scale-[0.97] shadow-sm">
              <span className="material-symbols-outlined text-[18px]" style={{ fontVariationSettings: "'FILL' 1" }}>stethoscope</span>
              {_("hero.cta")}
            </button>
          </div>
          <div className="hidden md:flex items-center justify-center w-40 h-40 shrink-0">
            <div className="absolute inset-0 bg-gradient-to-tr from-ai-gradient-start/20 to-ai-gradient-end/10 rounded-full blur-2xl" />
            <span className="material-symbols-outlined text-[100px] text-primary/30" style={{ fontVariationSettings: "'FILL' 1" }}>health_and_safety</span>
          </div>
        </div>
      </section>

      {/* Grid: 2 columns */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-card-gap overflow-hidden">

        {/* LEFT COLUMN */}
        <div className="lg:col-span-8 flex flex-col gap-card-gap min-h-0 overflow-hidden">

          {/* Appointment Card */}
          <div className="flex-none bg-surface-white rounded-3xl p-6 shadow-sm border border-border-subtle cursor-pointer transition-all hover:shadow-md"
            onClick={() => { if (nextAppointment) setApptOpen(true); else navigate(ROUTES.PATIENT_APPOINTMENTS); }}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-headline-sm text-text-primary">{_("home.next_appt")}</h2>
              {nextAppointment ? (
                <span className="bg-tertiary-container/10 text-tertiary-container px-3.5 py-1 rounded-full text-caption font-semibold flex items-center gap-1.5">
                  {nextAppointment.waitMinutes != null && (
                    <span className="w-1.5 h-1.5 bg-tertiary-container rounded-full animate-pulse" />
                  )}
                  {nextAppointment.waitMinutes != null ? `${_("home.live")}: ${nextAppointment.waitMinutes} min` : _("home.confirmed")}
                </span>
              ) : (
                <span className="text-caption text-on-surface-variant">{_("home.none")}</span>
              )}
            </div>
            {isLoading ? (
              <div className="flex items-center justify-center gap-2.5 py-8">
                <Spinner size="sm" />
                <span className="text-body-md text-on-surface-variant">{_("home.loading")}</span>
              </div>
            ) : nextAppointment ? (
              <div className="flex items-center gap-4 p-3.5 bg-surface-container-low rounded-2xl">
                <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[28px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[15px] text-on-surface">{nextAppointment.doctorName}</p>
                  <p className="text-body-md text-on-surface-variant truncate">{nextAppointment.specialty}</p>
                </div>
                <div className="text-right shrink-0 hidden sm:block">
                  <p className="font-semibold text-[15px] text-on-surface">{formatAppointmentDate(nextAppointment.datetime)}</p>
                  <p className="text-caption text-primary font-medium">{_("home.video")}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-2xl bg-surface-container-low flex items-center justify-center mx-auto">
                  <span className="material-symbols-outlined text-3xl text-on-surface-variant/40" style={{ fontVariationSettings: "'FILL' 0" }}>event_busy</span>
                </div>
                <p className="text-body-md text-on-surface-variant mt-3">{_("home.no_appt")}</p>
                <button onClick={(e) => { e.stopPropagation(); navigate(ROUTES.PATIENT_APPOINTMENTS); }}
                  className="mt-4 h-10 px-5 rounded-full bg-primary text-white text-sm font-semibold hover:opacity-85 transition-all active:scale-[0.97] shadow-sm">
                  {_("home.book_btn")}
                </button>
              </div>
            )}
          </div>

          {/* Quick Access Grid */}
          <div className="flex-1 min-h-0 grid grid-cols-2 gap-3">
            <button onClick={() => navigate(ROUTES.PATIENT_APPOINTMENTS)}
              className="bg-surface-white rounded-2xl shadow-sm border border-border-subtle flex flex-col items-center justify-center gap-2.5 transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-[0.97]">
              <span className="material-symbols-outlined text-3xl text-primary" style={{ fontVariationSettings: "'FILL' 0" }}>calendar_month</span>
              <span className="text-caption text-on-surface-variant font-medium">{_("home.quick_book")}</span>
            </button>
            <button onClick={() => navigate(ROUTES.PATIENT_DOCUMENTS)}
              className="bg-surface-white rounded-2xl shadow-sm border border-border-subtle flex flex-col items-center justify-center gap-2.5 transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-[0.97]">
              <span className="material-symbols-outlined text-3xl text-primary" style={{ fontVariationSettings: "'FILL' 0" }}>description</span>
              <span className="text-caption text-on-surface-variant font-medium">{_("home.quick_docs")}</span>
            </button>
            <button onClick={() => navigate(ROUTES.PATIENT_DOCUMENTS, { state: { filter: "prescriptions" } })}
              className="bg-surface-white rounded-2xl shadow-sm border border-border-subtle flex flex-col items-center justify-center gap-2.5 transition-all hover:shadow-md hover:-translate-y-0.5 active:scale-[0.97]">
              <span className="material-symbols-outlined text-3xl text-primary" style={{ fontVariationSettings: "'FILL' 0" }}>prescriptions</span>
              <span className="text-caption text-on-surface-variant font-medium">{_("home.quick_prescriptions")}</span>
            </button>
            <button onClick={() => setSosOpen(true)}
              className="bg-tertiary-container text-on-tertiary-container rounded-2xl shadow-sm flex flex-col items-center justify-center gap-2.5 transition-all hover:opacity-85 active:scale-[0.97]">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
              <span className="text-caption font-bold uppercase tracking-wide">{_("home.sos_btn")}</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Health Summary */}
        <div className="lg:col-span-4 min-h-0 overflow-hidden">
          <div className="h-full bg-surface-white rounded-3xl border border-border-subtle shadow-sm p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between flex-none">
              <h2 className="text-headline-sm text-text-primary">{_("home.health_summary")}</h2>
              <span className="material-symbols-outlined text-on-surface-variant/60 text-xl">monitoring</span>
            </div>

            <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-auto">
              <div className="flex-none bg-surface-container-low rounded-2xl p-4">
                <p className="text-caption text-on-surface-variant font-medium mb-1">{_("home.weight")}</p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-bold text-primary">
                    {weight != null ? weight : "\u2014"}
                  </span>
                  <span className="text-body-md text-on-surface-variant">kg</span>
                </div>
              </div>

              <div className="flex-none grid grid-cols-2 gap-3">
                <div className="bg-surface-container-low rounded-2xl p-4">
                  <p className="text-caption text-on-surface-variant font-medium mb-1">{_("home.blood_group")}</p>
                  <p className="text-lg font-bold text-primary">{bloodGroup || "\u2014"}</p>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-4">
                  <p className="text-caption text-on-surface-variant font-medium mb-1">{_("home.height")}</p>
                  <p className="text-lg font-bold text-primary">
                    {height != null ? `${height} cm` : "\u2014"}
                  </p>
                </div>
              </div>

              <div className="flex-none bg-error-container/20 rounded-2xl p-4 border border-error/15">
                <div className="flex items-center gap-1.5 text-error mb-1">
                  <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                  <span className="text-caption font-semibold">{_("home.allergies")}</span>
                </div>
                <p className="text-body-md text-on-surface-variant">
                  {allergies?.length ? allergies.join(", ") : _("home.no_allergies")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SOS Modal */}
      {sosOpen && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-5"
          onClick={(e) => { if (e.target === e.currentTarget) setSosOpen(false); }}>
          <div className="bg-surface-white rounded-3xl w-full max-w-sm p-7 text-center space-y-5">
            <div className="w-16 h-16 bg-error/10 rounded-full flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-error text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
            </div>
            <h2 className="text-headline-sm text-error font-bold">{_("home.sos_title")}</h2>
            <p className="text-body-md text-on-surface-variant">
              {_("home.sos_desc")}
            </p>
            <div className="space-y-2.5">
              {SOS_NUMBERS.map((item) => (
                <a key={item.number}
                  href={`tel:${item.number}`}
                  className="flex items-center gap-3.5 w-full bg-surface-container-low hover:bg-surface-container-high rounded-2xl p-3.5 transition-all active:scale-[0.98] no-underline">
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>{item.icon}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-bold text-on-surface text-sm">{item.label} &mdash; {item.number}</p>
                    <p className="text-caption text-on-surface-variant">{_(item.key)}</p>
                  </div>
                  <span className="material-symbols-outlined text-primary">call</span>
                </a>
              ))}
            </div>
            <button onClick={() => setSosOpen(false)}
              className="w-full border-2 border-outline/30 py-3.5 rounded-full font-semibold text-on-surface-variant hover:bg-surface-container-low transition-all active:scale-[0.97] text-sm">
              {_("home.sos_cancel")}
            </button>
          </div>
        </div>
      )}

      {/* Appointment Detail Modal */}
      {apptOpen && nextAppointment && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-5"
          onClick={(e) => { if (e.target === e.currentTarget) setApptOpen(false); }}>
          <div className="bg-surface-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-7 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-headline-sm">{_("home.appt_detail_title")}</h2>
              <button onClick={() => setApptOpen(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">
                close
              </button>
            </div>
            <div className="flex items-center gap-3.5 p-3.5 bg-surface-container-low rounded-2xl">
              <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-3xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>account_circle</span>
              </div>
              <div>
                <p className="font-bold text-[15px]">{nextAppointment.doctorName}</p>
                <p className="text-body-md text-on-surface-variant">{nextAppointment.specialty}</p>
              </div>
            </div>
            <div className="space-y-3.5">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">calendar_today</span>
                <div>
                  <p className="text-label-md font-bold">{formatAppointmentDate(nextAppointment.datetime)}</p>
                  <p className="text-caption text-on-surface-variant">{_("home.arrive_early")}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary">videocam</span>
                <div>
                  <p className="text-label-md font-bold">{_("home.video")}</p>
                  <p className="text-caption text-on-surface-variant">{_("home.link_sms")}</p>
                </div>
              </div>
            </div>
            <button onClick={() => {
              setApptOpen(false);
              if (nextAppointment?.doctorUuid) {
                window.open(`/teleconsultation/${nextAppointment.uuid}`, "_blank");
              }
            }}
              className="w-full bg-primary text-white py-3.5 rounded-full font-semibold hover:opacity-85 transition-all active:scale-[0.97] shadow-sm">
              {_("home.join_consult")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
