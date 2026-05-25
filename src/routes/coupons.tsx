import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Card, PageHeader, Button, Input, Modal, Badge } from "@/components/ui-kit";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/coupons")({ component: CouponsPage });

function CouponsPage() {
  const { coupons, addCoupon, deleteCoupon } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ code: "", percentOff: 10, expiresAt: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code) return;
    addCoupon({ code: form.code.toUpperCase(), percentOff: form.percentOff, expiresAt: form.expiresAt || new Date(Date.now() + 30 * 86400000).toISOString() });
    toast.success("Coupon created");
    setOpen(false); setForm({ code: "", percentOff: 10, expiresAt: "" });
  };

  return (
    <div>
      <PageHeader title="Tax & Coupons" subtitle="Discounts, promo codes, regional taxes"
        actions={<Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" />New coupon</Button>} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <h3 className="font-display font-bold mb-3">Active coupons</h3>
          <div className="space-y-2">
            {coupons.map(c => (
              <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40">
                <div>
                  <div className="font-mono font-semibold">{c.code}</div>
                  <div className="text-xs text-muted-foreground">{c.percentOff}% off · {c.redemptions} redemptions · expires {format(new Date(c.expiresAt), "MMM d, yyyy")}</div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => { deleteCoupon(c.id); toast.success("Removed"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            ))}
            {coupons.length === 0 && <div className="text-sm text-muted-foreground">No coupons yet.</div>}
          </div>
        </Card>

        <Card>
          <h3 className="font-display font-bold mb-3">Tax regions</h3>
          <div className="space-y-2 text-sm">
            {[
              { region: "United States", rate: "Variable (state)", tone: "info" as const },
              { region: "European Union", rate: "VAT 19–25%", tone: "success" as const },
              { region: "India", rate: "GST 18%", tone: "success" as const },
              { region: "United Kingdom", rate: "VAT 20%", tone: "success" as const },
              { region: "Canada", rate: "GST/HST 5–15%", tone: "info" as const },
            ].map(t => (
              <div key={t.region} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40">
                <div className="font-medium">{t.region}</div>
                <Badge tone={t.tone}>{t.rate}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create coupon">
        <form className="space-y-3" onSubmit={submit}>
          <Input placeholder="CODE" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} />
          <Input type="number" placeholder="% off" value={form.percentOff} onChange={e => setForm({ ...form, percentOff: Number(e.target.value) })} />
          <Input type="date" value={form.expiresAt.slice(0,10)} onChange={e => setForm({ ...form, expiresAt: new Date(e.target.value).toISOString() })} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
