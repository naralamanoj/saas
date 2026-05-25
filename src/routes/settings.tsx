import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Card, PageHeader, Button, Input, Select } from "@/components/ui-kit";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

function SettingsPage() {
  const { org, updateOrg, reset } = useStore();
  const [form, setForm] = useState(org);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateOrg(form);
    toast.success("Settings saved");
  };

  return (
    <div>
      <PageHeader title="Settings" subtitle="Workspace, branding, billing currency" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-display font-bold mb-3">Organization</h3>
          <form className="space-y-3" onSubmit={save}>
            <div>
              <label className="text-xs text-muted-foreground">Organization name</label>
              <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground">Currency</label>
                <Select value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })}>
                  {["USD","EUR","GBP","INR","JPY","CAD","AUD"].map(c => <option key={c}>{c}</option>)}
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Country</label>
                <Input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
              </div>
            </div>
            <Button type="submit">Save changes</Button>
          </form>
        </Card>

        <Card>
          <h3 className="font-display font-bold mb-3">Danger zone</h3>
          <p className="text-sm text-muted-foreground mb-3">Reset all demo data back to the seeded defaults. Useful while exploring the app.</p>
          <Button variant="destructive" onClick={() => { reset(); toast.success("Data reset"); }}>Reset workspace data</Button>
        </Card>

        <Card className="lg:col-span-2">
          <h3 className="font-display font-bold mb-3">Roles & permissions</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
            {[
              { r: "Super Admin", desc: "Full platform access incl. all orgs" },
              { r: "Owner", desc: "Full workspace control" },
              { r: "Billing Manager", desc: "Plans, invoices, payments" },
              { r: "Accountant", desc: "Read invoices, export reports" },
              { r: "Member", desc: "View dashboards, limited writes" },
              { r: "Viewer", desc: "Read-only access" },
            ].map(x => (
              <div key={x.r} className="p-3 rounded-lg bg-secondary/40">
                <div className="font-semibold">{x.r}</div>
                <div className="text-xs text-muted-foreground mt-1">{x.desc}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
