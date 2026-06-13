import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { doctorApi } from "../services/api";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";

export function AgendaPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [showNewSlot, setShowNewSlot] = useState(false);
  const [selectedDay, setSelectedDay] = useState(11);
  const [slotDate, setSlotDate] = useState(`2026-06-${String(selectedDay).padStart(2, "0")}`);
  const [slotStart, setSlotStart] = useState("");
  const [slotEnd, setSlotEnd] = useState("");
  const [slotType, setSlotType] = useState("consultation");

  const baseDate = new Date(2026, 5, 11);
  const getWeekMonday = (offset: number) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() + offset * 7);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return d;
  };
  const weekMonday = getWeekMonday(currentWeekOffset);
  const weekSunday = new Date(weekMonday);
  weekSunday.setDate(weekMonday.getDate() + 6);
  const monthNames = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const weekLabel = `Semaine du ${weekMonday.getDate()}-${weekSunday.getDate()} ${monthNames[weekSunday.getMonth()]} 2026`;
  const weekDays: number[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekMonday);
    d.setDate(weekMonday.getDate() + i);
    weekDays.push(d.getDate());
  }

  const { data: agenda } = useQuery({
    queryKey: ["doctor-agenda"],
    queryFn: () => doctorApi.getAgenda(),
    staleTime: 30000,
    retry: false,
  });

  const { mutate: createSlot, isPending: creatingSlot } = useMutation({
    mutationFn: () => doctorApi.createAgendaSlot({ date: slotDate, startTime: slotStart, endTime: slotEnd, type: slotType }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["doctor-agenda"] }); setShowNewSlot(false); toast.success(_("common.saved")); },
    onError: () => toast.error(_("common.error")),
  });

  const TODAY = agenda || [
    { time: "09:00", title: _("doctor.agenda.type_presentiel") + " — " + "Jean Dupont", patient: "Suivi cardiaque", color: "bg-primary", type: _("doctor.agenda.type_presentiel") },
    { time: "10:00", title: "Staff", patient: _("doctor.agenda.type_reunion") + " équipe cardiologie", color: "bg-secondary", type: _("doctor.agenda.type_reunion") },
    { time: "11:00", title: _("doctor.agenda.type_video"), patient: "Léa Durand — Suivi", color: "bg-primary", type: _("doctor.agenda.type_video") },
    { time: "12:00", title: "Pause", patient: "", color: "bg-surface-variant-1", type: "" },
    { time: "14:00", title: _("doctor.agenda.type_presentiel"), patient: "Marc Ouellet — Nouveau patient", color: "bg-primary", type: _("doctor.agenda.type_presentiel"), highlighted: true },
    { time: "15:00", title: _("doctor.agenda.type_examen"), patient: "Sophie Robert — IRM", color: "bg-secondary", type: _("doctor.agenda.type_examen") },
    { time: "16:00", title: _("doctor.agenda.type_reunion"), patient: "Bloc Opératoire B", color: "bg-tertiary", type: _("doctor.agenda.type_reunion") },
    { time: "17:00", title: "Documentation", patient: "Comptes rendus journaliers", color: "bg-surface-variant-1", type: _("doctor.agenda.type_admin") },
  ];

  const WEEK = [_("day.mon"), _("day.tue"), _("day.wed"), _("day.thu"), _("day.fri"), _("day.sat"), _("day.sun")];

  const MONTH_DAYS = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-card-gap">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">event</span>
            {_("doctor.agenda.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{weekLabel}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setCurrentWeekOffset(currentWeekOffset - 1)} className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          </button>
          <button onClick={() => setShowNewSlot(!showNewSlot)} className="px-4 py-2 rounded-full bg-primary text-white text-sm font-bold hover:shadow-lg active:scale-95 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">add</span>
            {_("doctor.agenda.new")}
          </button>
          <button onClick={() => setCurrentWeekOffset(currentWeekOffset + 1)} className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </button>
        </div>
      </div>

      {/* Mini calendar grid */}
      <div className="bg-surface-white p-6 rounded-3xl shadow-sm border border-border-subtle">
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {WEEK.map((d) => (
            <div key={d} className="text-xs font-bold text-outline uppercase py-2">{d}</div>
          ))}
          {MONTH_DAYS.map((d) => {
            const inWeek = weekDays.includes(d);
            return (
              <div
                key={d}
                onClick={() => { setSelectedDay(d); setSlotDate(`2026-06-${String(d).padStart(2, "0")}`); }}
                className={`py-2 text-sm rounded-xl cursor-pointer transition-colors hover:bg-surface-container ${
                  d === selectedDay ? "bg-primary text-white font-bold hover:bg-primary" : inWeek ? "bg-primary/10 text-primary font-semibold" : "text-on-surface"
                }`}
              >
                {d}
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline */}
      <div className="bg-surface-white rounded-3xl shadow-sm border border-border-subtle overflow-hidden">
        <div className="p-6 border-b border-border-subtle">
          <h2 className="text-headline-sm font-headline-sm text-primary">{_("doctor.agenda.today")} — {selectedDay} Juin 2026</h2>
        </div>
        <div className="divide-y divide-border-subtle">
          {TODAY.map((item) => (
            <div
              key={item.time}
              className={`flex items-stretch hover:bg-surface-container-low transition-colors ${
                item.highlighted ? "bg-surface-container-low border-l-4 border-primary" : "border-l-4 border-transparent"
              }`}
            >
              <div className="w-20 flex flex-col items-center justify-center py-4 border-r border-border-subtle">
                <span className="text-label-md font-black text-on-surface">{item.time}</span>
              </div>
              <div className="flex-1 flex items-center justify-between py-4 px-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-2 h-2 rounded-full ${item.color}`} />
                    <span className="font-bold text-on-surface">{item.title}</span>
                    {item.type && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-medium">
                        {item.type}
                      </span>
                    )}
                  </div>
                  {item.patient && <p className="text-sm text-on-surface-variant">{item.patient}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showNewSlot && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowNewSlot(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("doctor.agenda.new")}</h2>
              <button onClick={() => setShowNewSlot(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.date")}</label>
                <input type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.start_time")}</label>
                  <input type="time" value={slotStart} onChange={(e) => setSlotStart(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
                </div>
                <div>
                  <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.end_time")}</label>
                  <input type="time" value={slotEnd} onChange={(e) => setSlotEnd(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.type")}</label>
                <select value={slotType} onChange={(e) => setSlotType(e.target.value)} className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors">
                  <option value="consultation">{_("doctor.agenda.type_presentiel")}</option>
                  <option value="teleconsultation">{_("doctor.agenda.type_video")}</option>
                  <option value="urgence">{_("doctor.emergency")}</option>
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface mb-1.5 block">{_("doctor.medecin")}</label>
                <select className="w-full px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant/20 text-sm text-on-surface outline-none focus:border-primary transition-colors">
                  <option value="sehha">Dr. Sehha</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowNewSlot(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={() => createSlot()} disabled={creatingSlot} className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{creatingSlot ? "..." : _("doctor.agenda.add")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
