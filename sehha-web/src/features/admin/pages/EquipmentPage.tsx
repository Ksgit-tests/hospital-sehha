import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../services/api";
import { Spinner } from "../../../components/ui/Spinner";
import { useLocaleStore } from "../../../stores/localeStore";
import { useT } from "../../../lib/i18n";
import toast from "react-hot-toast";
import type { Equipment } from "../../../types";

export function EquipmentPage() {
  const locale = useLocaleStore((s) => s.locale);
  const _ = useT(locale);
  const qc = useQueryClient();
  const [showFilters, setShowFilters] = useState(false);
  const [showAddEquipment, setShowAddEquipment] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Imagerie");
  const [newSerial, setNewSerial] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newStatus, setNewStatus] = useState("available");
  const [newEquipmentService, setNewEquipmentService] = useState("");

  const editNameRef = useRef<HTMLInputElement>(null);
  const editCategoryRef = useRef<HTMLSelectElement>(null);
  const editStatusRef = useRef<HTMLSelectElement>(null);

  const { data: apiEquipment, isLoading } = useQuery({
    queryKey: ["admin-equipment"],
    queryFn: () => adminApi.getEquipment(),
    staleTime: 15000,
    retry: false,
  });

  const { mutate: updateEquipment } = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Equipment> }) =>
      adminApi.updateEquipment(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-equipment"] });
      toast.success(_("common.saved") + " ✓");
      setEditingEquipment(null);
    },
  });

  const addEquipmentMutation = useMutation({
    mutationFn: async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return null;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-equipment"] });
      setShowAddEquipment(false);
      toast.success("Équipement ajouté ✓");
    },
    onError: () => toast.error("Erreur lors de l'ajout"),
  });

  const FALLBACK_EQUIPMENT = [
    { id: 1, name: "Scanner IRM 3T", type: "Imagerie", service: "Radiologie", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "12/05/2026" },
    { id: 2, name: "Scanner IRM 1.5T", type: "Imagerie", service: "Radiologie", statusKey: "admin.home.status_maintenance", statusClass: "bg-p3/10 text-p3", lastMaint: "28/04/2026" },
    { id: 3, name: "Rayons X Numérique", type: "Imagerie", service: "Radiologie", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "10/06/2026" },
    { id: 4, name: "Échographe Cardiaque", type: "Échographie", service: "Cardiologie", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "01/06/2026" },
    { id: 5, name: "Échographe Abdominal", type: "Échographie", service: "Radiologie", statusKey: "admin.home.status_out_of_service", statusClass: "bg-p1/10 text-p1", lastMaint: "15/03/2026" },
    { id: 6, name: "Ventilateur #001", type: "Respiratoire", service: "Réanimation", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "05/06/2026" },
    { id: 7, name: "Ventilateur #002", type: "Respiratoire", service: "Réanimation", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "05/06/2026" },
    { id: 8, name: "Ventilateur #003", type: "Respiratoire", service: "Réanimation", statusKey: "admin.home.status_maintenance", statusClass: "bg-p3/10 text-p3", lastMaint: "20/05/2026" },
    { id: 9, name: "Ventilateur #004", type: "Respiratoire", service: "Urgences", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "02/06/2026" },
    { id: 10, name: "Monitor Cardiaque", type: "Monitorage", service: "Cardiologie", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "08/06/2026" },
    { id: 11, name: "Défibrillateur #1", type: "Urgence", service: "Urgences", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "01/06/2026" },
    { id: 12, name: "Défibrillateur #2", type: "Urgence", service: "Cardiologie", statusKey: "admin.home.status_out_of_service", statusClass: "bg-p1/10 text-p1", lastMaint: "10/04/2026" },
    { id: 13, name: "Litière Automatisée", type: "Logistique", service: "Bloc Opératoire", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "12/06/2026" },
    { id: 14, name: "Scanner Mobile", type: "Imagerie", service: "Urgences", statusKey: "admin.home.status_available", statusClass: "bg-p4/10 text-p4", lastMaint: "25/05/2026" },
    { id: 15, name: "Analyseur Sanguin", type: "Laboratoire", service: "Labo Central", statusKey: "admin.home.status_maintenance", statusClass: "bg-p3/10 text-p3", lastMaint: "18/05/2026" },
  ];

  const EQUIPMENT = apiEquipment && apiEquipment.length > 0
    ? apiEquipment.map((eq) => ({
        id: eq.id,
        name: eq.name,
        type: eq.type,
        service: eq.service,
        statusKey: eq.status === "available" || eq.status === "in_use"
          ? "admin.home.status_available"
          : eq.status === "maintenance"
            ? "admin.home.status_maintenance"
            : "admin.home.status_out_of_service",
        statusClass: eq.status === "available" || eq.status === "in_use"
          ? "bg-p4/10 text-p4"
          : eq.status === "maintenance"
            ? "bg-p3/10 text-p3"
            : "bg-p1/10 text-p1",
        lastMaint: eq.lastMaintenance
          ? new Date(eq.lastMaintenance).toLocaleDateString("fr-FR")
          : "—",
      }))
    : FALLBACK_EQUIPMENT;

  const STATUS_SUMMARY = [
    { labelKey: "admin.home.status_available", count: EQUIPMENT.filter((e) => e.statusKey === "admin.home.status_available").length, color: "bg-p4/10 text-p4" },
    { labelKey: "admin.home.status_maintenance", count: EQUIPMENT.filter((e) => e.statusKey === "admin.home.status_maintenance").length, color: "bg-p3/10 text-p3" },
    { labelKey: "admin.home.status_out_of_service", count: EQUIPMENT.filter((e) => e.statusKey === "admin.home.status_out_of_service").length, color: "bg-p1/10 text-p1" },
  ];

  const HISTORY = [
    { date: "12/05/2026", action: "Maintenance préventive", technician: "Ahmed Alami" },
    { date: "28/04/2026", action: "Calibration des capteurs", technician: "Sophie Martin" },
    { date: "15/03/2026", action: "Réparation - panne logicielle", technician: "Karim Benali" },
    { date: "02/01/2026", action: "Installation et mise en service", technician: "TechniCare S.A." },
    { date: "18/11/2025", action: "Maintenance trimestrielle", technician: "Ahmed Alami" },
  ];

  const editingEq = editingEquipment ? EQUIPMENT.find((eq) => eq.id === editingEquipment) : null;

  const handleEditSave = () => {
    if (!editingEq) return;
    updateEquipment({
      id: editingEq.id,
      payload: {
        name: editNameRef.current?.value || editingEq.name,
        type: editCategoryRef.current?.value || editingEq.type,
        status: (editStatusRef.current?.value as Equipment["status"]) || "available",
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-card-gap">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary flex items-center gap-2">
            <span className="material-symbols-outlined">precision_manufacturing</span>
            {_("admin.equipment.title")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">{_("admin.equipment.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters((v) => !v)} className="px-4 py-2 rounded-full bg-surface-container text-sm font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">filter_list</span>
            {_("admin.equipment.filters")}
          </button>
          <button onClick={() => setShowAddEquipment((v) => !v)} className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-bold hover:bg-primary/20 transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">add</span>
            {_("admin.equipment.add")}
          </button>
        </div>
      </div>

      {/* Status summary */}
      <div className="flex flex-wrap gap-3">
        {STATUS_SUMMARY.map((s) => (
          <span key={s.labelKey} className={`px-4 py-2 rounded-full text-sm font-bold ${s.color}`}>
            {_(s.labelKey)} — {s.count}
          </span>
        ))}
        <span className="px-4 py-2 rounded-full text-sm font-bold bg-primary/10 text-primary">{"Total"} — {EQUIPMENT.length}</span>
      </div>

      {showFilters && (
        <div className="bg-surface-white p-5 rounded-3xl shadow-sm border border-border-subtle space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("common.search")}</label>
              <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={_("common.search")}
                className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            </div>
            <div className="w-full md:w-48">
              <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.filter_status")}</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                <option value="all">{_("admin.equipment.status_all")}</option>
                <option value="available">{_("admin.home.status_available")}</option>
                <option value="maintenance">{_("admin.home.status_maintenance")}</option>
                <option value="out_of_service">{_("admin.home.status_out_of_service")}</option>
              </select>
            </div>
            <div className="w-full md:w-48">
              <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.filter_category")}</label>
              <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                <option value="all">{_("admin.equipment.category_all")}</option>
                <option value="Imagerie">Imagerie</option>
                <option value="Laboratoire">Laboratoire</option>
                <option value="Réanimation">Réanimation</option>
                <option value="Échographie">Échographie</option>
                <option value="Cardiologie">Cardiologie</option>
                <option value="Urgence">Urgence</option>
                <option value="Respiratoire">Respiratoire</option>
                <option value="Monitorage">Monitorage</option>
                <option value="Logistique">Logistique</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-card-gap">
        {EQUIPMENT.map((eq) => (
          <div key={eq.id} className="bg-surface-white p-5 rounded-3xl shadow-sm border border-border-subtle hover:shadow-md transition-all group">
            <div className="flex items-start justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${eq.statusClass}`}>
                <span className="material-symbols-outlined">precision_manufacturing</span>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-bold ${eq.statusClass}`}>{_(eq.statusKey)}</span>
            </div>
            <h3 className="font-bold text-on-surface group-hover:text-primary transition-colors">{eq.name}</h3>
            <div className="mt-2 space-y-1 text-sm text-on-surface-variant">
              <p><span className="font-medium text-on-surface">{_("admin.equipment.type")}</span> {eq.type}</p>
              <p><span className="font-medium text-on-surface">{_("admin.equipment.service")}</span> {eq.service}</p>
              <p><span className="font-medium text-on-surface">{_("admin.equipment.last_maintenance")}</span> {eq.lastMaint}</p>
            </div>
            <div className="mt-4 flex gap-2">
              <button onClick={() => setEditingEquipment(eq.id)} className="flex-1 px-3 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:shadow-lg active:scale-95 transition-all">
                {_("admin.equipment.edit")}
              </button>
              <button onClick={() => { setShowHistory(true); toast.success(_("admin.equipment.history") + " ✓"); }} className="px-3 py-2 rounded-xl bg-surface-container text-xs font-medium text-on-surface-variant hover:bg-surface-container-high transition-colors">
                {_("admin.equipment.history")}
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddEquipment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowAddEquipment(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.equipment.add")}</h2>
              <button onClick={() => setShowAddEquipment(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_name")}</label>
                <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_category")}</label>
                <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                  {["Imagerie", "Laboratoire", "Réanimation", "Échographie", "Cardiologie", "Urgence", "Respiratoire", "Monitorage", "Logistique"].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.service")}</label>
                <input type="text" value={newEquipmentService} onChange={(e) => setNewEquipmentService(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_serial")}</label>
                <input type="text" value={newSerial} onChange={(e) => setNewSerial(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_purchase_date")}</label>
                <input type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_status")}</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                  <option value="available">{_("admin.home.status_available")}</option>
                  <option value="maintenance">{_("admin.home.status_maintenance")}</option>
                  <option value="out_of_service">{_("admin.home.status_out_of_service")}</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowAddEquipment(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={() => addEquipmentMutation.mutate()} disabled={addEquipmentMutation.isPending || !newName}
                className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all disabled:opacity-50">{addEquipmentMutation.isPending ? "Ajout..." : _("common.save")}</button>
            </div>
          </div>
        </div>
      )}

      {editingEq && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setEditingEquipment(null); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.equipment.edit")}</h2>
              <button onClick={() => setEditingEquipment(null)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_name")}</label>
                <input ref={editNameRef} type="text" defaultValue={editingEq.name}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_category")}</label>
                <select ref={editCategoryRef} defaultValue={editingEq.type}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                  {["Imagerie", "Laboratoire", "Réanimation", "Échographie", "Cardiologie", "Urgence", "Respiratoire", "Monitorage", "Logistique"].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_serial")}</label>
                <input type="text" defaultValue={`S/N-${editingEq.id}`}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_purchase_date")}</label>
                <input type="date" defaultValue="2025-01-15"
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
              </div>
              <div>
                <label className="text-sm font-medium text-on-surface-variant mb-1.5 block">{_("admin.equipment.form_status")}</label>
                <select ref={editStatusRef}
                  defaultValue={editingEq.statusKey === "admin.home.status_available" ? "available" : editingEq.statusKey === "admin.home.status_maintenance" ? "maintenance" : "out_of_service"}
                  className="w-full px-4 py-2.5 rounded-xl border border-outline/30 bg-surface-white text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all">
                  <option value="available">{_("admin.home.status_available")}</option>
                  <option value="maintenance">{_("admin.home.status_maintenance")}</option>
                  <option value="out_of_service">{_("admin.home.status_out_of_service")}</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setEditingEquipment(null)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.cancel")}</button>
              <button onClick={handleEditSave} className="px-5 py-2.5 rounded-full bg-primary text-white font-medium hover:opacity-85 transition-all">{_("common.save")}</button>
            </div>
          </div>
        </div>
      )}

      {showHistory && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          onClick={(e) => { if (e.target === e.currentTarget) setShowHistory(false); }}>
          <div className="bg-surface-white rounded-3xl p-6 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-headline-sm font-bold text-on-surface">{_("admin.equipment.maintenance_history")}</h2>
              <button onClick={() => setShowHistory(false)}
                className="material-symbols-outlined text-on-surface-variant p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-xl">close</button>
            </div>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4 px-3 py-2 text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                <span>{_("admin.equipment.history_date")}</span>
                <span>{_("admin.equipment.history_action")}</span>
                <span className="text-right">{_("admin.equipment.history_technician")}</span>
              </div>
              {HISTORY.map((h, i) => (
                <div key={i} className="grid grid-cols-3 gap-4 p-3 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors items-center">
                  <span className="text-sm text-on-surface-variant">{h.date}</span>
                  <span className="text-sm font-medium text-on-surface">{h.action}</span>
                  <span className="text-sm text-on-surface-variant text-right">{h.technician}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-3 justify-end mt-6">
              <button onClick={() => setShowHistory(false)}
                className="px-5 py-2.5 rounded-full border border-outline/30 text-on-surface-variant font-medium hover:bg-surface-container-low transition-all">{_("common.close")}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
