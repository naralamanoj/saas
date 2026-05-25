import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Card, PageHeader, Button, Input, Select, Modal, Badge } from "@/components/ui-kit";
import { useMemo, useState } from "react";
import { Plus, Trash2, Edit3, Search } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/customers")({ component: CustomersPage });

function CustomersPage() {
  const { customers, addCustomer, updateCustomer, deleteCustomer } = useStore();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", company: "", country: "US", status: "active" as const });

  const filtered = useMemo(() => customers.filter(c =>
    (status === "all" || c.status === status) &&
    (q === "" || (c.name + c.email + c.company).toLowerCase().includes(q.toLowerCase()))
  ), [customers, q, status]);

  const startEdit = (id: string) => {
    const c = customers.find(x => x.id === id)!;
    setEditing(id);
    setForm({ name: c.name, email: c.email, company: c.company, country: c.country, status: c.status as any });
    setOpen(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) { toast.error("Name and email required"); return; }
    if (editing) { updateCustomer(editing, form); toast.success("Customer updated"); }
    else { addCustomer(form); toast.success("Customer added"); }
    setOpen(false); setEditing(null); setForm({ name: "", email: "", company: "", country: "US", status: "active" });
  };

  return (
    <div>
      <PageHeader title="Customers" subtitle={`${customers.length} total — manage profiles & billing`}
        actions={<Button onClick={() => { setEditing(null); setForm({ name: "", email: "", company: "", country: "US", status: "active" }); setOpen(true); }}><Plus className="w-4 h-4" />New customer</Button>} />

      <Card className="mb-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by name, email, company…" value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <Select value={status} onChange={e => setStatus(e.target.value)} className="w-44">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="churned">Churned</option>
          </Select>
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
              <tr><th className="text-left p-4">Customer</th><th className="text-left p-4">Company</th><th className="text-left p-4">Country</th><th className="text-left p-4">Status</th><th className="text-right p-4">Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-t border-border hover:bg-accent/40">
                  <td className="p-4">
                    <div className="font-medium">{c.name}</div>
                    <div className="text-xs text-muted-foreground">{c.email}</div>
                  </td>
                  <td className="p-4">{c.company}</td>
                  <td className="p-4">{c.country}</td>
                  <td className="p-4"><Badge tone={c.status === "active" ? "success" : c.status === "trial" ? "info" : "neutral"}>{c.status}</Badge></td>
                  <td className="p-4 text-right">
                    <div className="inline-flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => startEdit(c.id)}><Edit3 className="w-3.5 h-3.5" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => { deleteCustomer(c.id); toast.success("Customer removed"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No customers found.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit customer" : "New customer"}>
        <form className="space-y-3" onSubmit={submit}>
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          </div>
          <Input placeholder="Company" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input placeholder="Country (e.g. US)" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
            <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as any })}>
              <option value="active">Active</option><option value="trial">Trial</option><option value="churned">Churned</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">{editing ? "Save changes" : "Create"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
