import { createFileRoute } from "@tanstack/react-router";
import { useStore, formatCurrency } from "@/lib/store";
import { Card, PageHeader, Button, Input, Select, Modal, Badge } from "@/components/ui-kit";
import { useState } from "react";
import { Plus, Trash2, Check, Star } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/plans")({ component: PlansPage });

function PlansPage() {
  const { plans, org, addPlan, updatePlan, deletePlan } = useStore();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", price: 0, interval: "monthly" as "monthly" | "yearly", features: "", active: true });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) { toast.error("Name required"); return; }
    const payload = { ...form, features: form.features.split("\n").map(s => s.trim()).filter(Boolean) };
    if (editing) { updatePlan(editing, payload); toast.success("Plan updated"); }
    else { addPlan(payload); toast.success("Plan created"); }
    setOpen(false); setEditing(null); setForm({ name: "", price: 0, interval: "monthly", features: "", active: true });
  };

  const startEdit = (id: string) => {
    const p = plans.find(x => x.id === id)!;
    setEditing(id);
    setForm({ name: p.name, price: p.price, interval: p.interval, features: p.features.join("\n"), active: p.active });
    setOpen(true);
  };

  return (
    <div>
      <PageHeader title="Plans" subtitle="Pricing tiers & feature limits"
        actions={<Button onClick={() => { setEditing(null); setForm({ name: "", price: 0, interval: "monthly", features: "", active: true }); setOpen(true); }}><Plus className="w-4 h-4" />New plan</Button>} />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {plans.map((p, idx) => (
          <Card key={p.id} className={`relative flex flex-col ${idx === 1 ? "ring-2 ring-primary shadow-glow" : ""}`}>
            {idx === 1 && <Badge tone="info" ><Star className="w-3 h-3 mr-1 inline" />Most popular</Badge>}
            <h3 className="font-display font-bold text-xl mt-2">{p.name}</h3>
            <div className="mt-3"><span className="text-3xl font-display font-bold">{formatCurrency(p.price, org.currency)}</span><span className="text-muted-foreground text-sm">/{p.interval === "yearly" ? "yr" : "mo"}</span></div>
            <Badge tone={p.active ? "success" : "neutral"}>{p.active ? "Active" : "Archived"}</Badge>
            <ul className="mt-4 space-y-2 text-sm flex-1">
              {p.features.map((f, i) => <li key={i} className="flex gap-2"><Check className="w-4 h-4 text-success shrink-0 mt-0.5" />{f}</li>)}
            </ul>
            <div className="mt-4 flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => startEdit(p.id)}>Edit</Button>
              <Button variant="ghost" size="sm" onClick={() => updatePlan(p.id, { active: !p.active })}>{p.active ? "Archive" : "Activate"}</Button>
              <Button variant="ghost" size="sm" onClick={() => { deletePlan(p.id); toast.success("Plan removed"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit plan" : "New plan"}>
        <form className="space-y-3" onSubmit={submit}>
          <Input placeholder="Plan name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input type="number" placeholder="Price" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} />
            <Select value={form.interval} onChange={e => setForm({ ...form, interval: e.target.value as any })}>
              <option value="monthly">Monthly</option><option value="yearly">Yearly</option>
            </Select>
          </div>
          <textarea className="min-h-28 w-full rounded-lg bg-input border border-border p-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            placeholder="One feature per line" value={form.features} onChange={e => setForm({ ...form, features: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e => setForm({ ...form, active: e.target.checked })} /> Active</label>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? "Save changes" : "Create plan"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
