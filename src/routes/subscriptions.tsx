import { createFileRoute } from "@tanstack/react-router";
import { useStore, formatCurrency } from "@/lib/store";
import { Card, PageHeader, Button, Select, Modal, Badge, Input } from "@/components/ui-kit";
import { useState } from "react";
import { Plus, Ban } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/subscriptions")({ component: SubscriptionsPage });

function SubscriptionsPage() {
  const { subscriptions, plans, customers, org, addSubscription, updateSubscription, cancelSubscription } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ customerId: "", planId: "", status: "active" as const, renewsAt: "" });
  const [filter, setFilter] = useState("all");

  const filtered = subscriptions.filter(s => filter === "all" || s.status === filter);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerId || !form.planId) { toast.error("Customer and plan required"); return; }
    addSubscription({ ...form, startedAt: new Date().toISOString(), renewsAt: form.renewsAt || new Date(Date.now() + 30 * 86400000).toISOString() });
    toast.success("Subscription created");
    setOpen(false); setForm({ customerId: "", planId: "", status: "active", renewsAt: "" });
  };

  return (
    <div>
      <PageHeader title="Subscriptions" subtitle="Lifecycle & renewals"
        actions={<Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" />New subscription</Button>} />

      <Card className="mb-4">
        <div className="flex flex-wrap gap-2">
          {["all","active","trialing","past_due","cancelled"].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${filter === s ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent"}`}>
              {s.replace("_"," ")} ({s === "all" ? subscriptions.length : subscriptions.filter(x => x.status === s).length})
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="text-left p-4">Customer</th><th className="text-left p-4">Plan</th><th className="text-left p-4">Status</th><th className="text-left p-4">Started</th><th className="text-left p-4">Renews</th><th className="text-left p-4">MRR</th><th className="text-right p-4">Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(s => {
                const c = customers.find(x => x.id === s.customerId);
                const p = plans.find(x => x.id === s.planId);
                const tone = s.status === "active" ? "success" : s.status === "trialing" ? "info" : s.status === "past_due" ? "warning" : "neutral";
                return (
                  <tr key={s.id} className="border-t border-border hover:bg-accent/40">
                    <td className="p-4"><div className="font-medium">{c?.name ?? "—"}</div><div className="text-xs text-muted-foreground">{c?.company}</div></td>
                    <td className="p-4">{p?.name}</td>
                    <td className="p-4">
                      <Select value={s.status} onChange={e => updateSubscription(s.id, { status: e.target.value as any })} className="!h-8 !text-xs w-32">
                        <option value="active">active</option><option value="trialing">trialing</option><option value="past_due">past_due</option><option value="cancelled">cancelled</option>
                      </Select>
                    </td>
                    <td className="p-4 text-muted-foreground">{format(new Date(s.startedAt), "MMM d, yyyy")}</td>
                    <td className="p-4 text-muted-foreground">{format(new Date(s.renewsAt), "MMM d, yyyy")}</td>
                    <td className="p-4 font-medium">{p ? formatCurrency(p.interval === "yearly" ? p.price / 12 : p.price, org.currency) : "—"}</td>
                    <td className="p-4 text-right">
                      <Button size="sm" variant="ghost" onClick={() => { cancelSubscription(s.id); toast.success("Cancelled"); }}><Ban className="w-3.5 h-3.5" /></Button>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No subscriptions.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="New subscription">
        <form className="space-y-3" onSubmit={submit}>
          <Select value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })}>
            <option value="">Select customer…</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.company}</option>)}
          </Select>
          <Select value={form.planId} onChange={e => setForm({ ...form, planId: e.target.value })}>
            <option value="">Select plan…</option>
            {plans.filter(p => p.active).map(p => <option key={p.id} value={p.id}>{p.name} — {formatCurrency(p.price)}/{p.interval}</option>)}
          </Select>
          <Input type="date" value={form.renewsAt.slice(0,10)} onChange={e => setForm({ ...form, renewsAt: new Date(e.target.value).toISOString() })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
