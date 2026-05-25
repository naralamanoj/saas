import { createFileRoute } from "@tanstack/react-router";
import { useStore, formatCurrency } from "@/lib/store";
import { Card, PageHeader, Button, Input, Select, Modal, Badge } from "@/components/ui-kit";
import { useMemo, useState } from "react";
import { Plus, Check, Trash2, Download, Search } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/invoices")({ component: InvoicesPage });

function InvoicesPage() {
  const { invoices, customers, org, addInvoice, markInvoicePaid, deleteInvoice, updateInvoice } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState({ customerId: "", amount: 0, tax: 0, status: "open" as const, dueAt: "" });

  const filtered = useMemo(() => invoices.filter(i =>
    (status === "all" || i.status === status) &&
    (q === "" || i.number.toLowerCase().includes(q.toLowerCase()))
  ), [invoices, q, status]);

  const totals = {
    paid: invoices.filter(i => i.status === "paid").reduce((s,i) => s + i.amount + i.tax, 0),
    open: invoices.filter(i => i.status === "open").reduce((s,i) => s + i.amount + i.tax, 0),
    overdue: invoices.filter(i => i.status === "overdue").reduce((s,i) => s + i.amount + i.tax, 0),
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerId || !form.amount) { toast.error("Customer and amount required"); return; }
    addInvoice({ ...form, issuedAt: new Date().toISOString(), dueAt: form.dueAt || new Date(Date.now() + 14 * 86400000).toISOString() });
    toast.success("Invoice issued");
    setOpen(false); setForm({ customerId: "", amount: 0, tax: 0, status: "open", dueAt: "" });
  };

  const exportCsv = () => {
    const rows = [["Number","Customer","Amount","Tax","Status","Issued","Due"]];
    filtered.forEach(i => {
      const c = customers.find(x => x.id === i.customerId);
      rows.push([i.number, c?.name ?? "", String(i.amount), String(i.tax), i.status, i.issuedAt, i.dueAt]);
    });
    const csv = rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "invoices.csv"; a.click();
    toast.success("Exported CSV");
  };

  return (
    <div>
      <PageHeader title="Invoices" subtitle="Issue, track and reconcile"
        actions={<>
          <Button variant="secondary" onClick={exportCsv}><Download className="w-4 h-4" />Export</Button>
          <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" />New invoice</Button>
        </>} />

      <div className="grid grid-cols-3 gap-4 mb-4">
        <Card><div className="text-xs uppercase text-muted-foreground">Paid</div><div className="text-2xl font-display font-bold mt-1 text-success">{formatCurrency(totals.paid, org.currency)}</div></Card>
        <Card><div className="text-xs uppercase text-muted-foreground">Open</div><div className="text-2xl font-display font-bold mt-1 text-warning">{formatCurrency(totals.open, org.currency)}</div></Card>
        <Card><div className="text-xs uppercase text-muted-foreground">Overdue</div><div className="text-2xl font-display font-bold mt-1 text-destructive">{formatCurrency(totals.overdue, org.currency)}</div></Card>
      </div>

      <Card className="mb-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by invoice number…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <Select value={status} onChange={e => setStatus(e.target.value)} className="w-44">
            <option value="all">All statuses</option><option value="paid">Paid</option><option value="open">Open</option><option value="overdue">Overdue</option><option value="draft">Draft</option>
          </Select>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="text-left p-4">Invoice</th><th className="text-left p-4">Customer</th><th className="text-left p-4">Total</th><th className="text-left p-4">Status</th><th className="text-left p-4">Due</th><th className="text-right p-4">Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(i => {
                const c = customers.find(x => x.id === i.customerId);
                const tone = i.status === "paid" ? "success" : i.status === "overdue" ? "destructive" : i.status === "open" ? "warning" : "neutral";
                return (
                  <tr key={i.id} className="border-t border-border hover:bg-accent/40">
                    <td className="p-4 font-mono text-xs">{i.number}</td>
                    <td className="p-4">{c?.name}<div className="text-xs text-muted-foreground">{c?.email}</div></td>
                    <td className="p-4 font-medium">{formatCurrency(i.amount + i.tax, org.currency)}<div className="text-xs text-muted-foreground">incl. {formatCurrency(i.tax, org.currency)} tax</div></td>
                    <td className="p-4"><Badge tone={tone}>{i.status}</Badge></td>
                    <td className="p-4 text-muted-foreground">{format(new Date(i.dueAt), "MMM d, yyyy")}</td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-1">
                        {i.status !== "paid" && <Button size="sm" variant="ghost" onClick={() => { markInvoicePaid(i.id); toast.success("Marked paid"); }}><Check className="w-3.5 h-3.5" /></Button>}
                        <Button size="sm" variant="ghost" onClick={() => { deleteInvoice(i.id); toast.success("Deleted"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">No invoices.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="New invoice">
        <form className="space-y-3" onSubmit={submit}>
          <Select value={form.customerId} onChange={e => setForm({ ...form, customerId: e.target.value })}>
            <option value="">Select customer…</option>
            {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.company}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input type="number" placeholder="Amount" value={form.amount} onChange={e => setForm({ ...form, amount: Number(e.target.value), tax: +(Number(e.target.value) * 0.18).toFixed(2) })} />
            <Input type="number" placeholder="Tax (auto 18%)" value={form.tax} onChange={e => setForm({ ...form, tax: Number(e.target.value) })} />
          </div>
          <Input type="date" value={form.dueAt.slice(0,10)} onChange={e => setForm({ ...form, dueAt: new Date(e.target.value).toISOString() })} />
          <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as any })}>
            <option value="draft">Draft</option><option value="open">Open</option><option value="paid">Paid</option><option value="overdue">Overdue</option>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Issue invoice</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
