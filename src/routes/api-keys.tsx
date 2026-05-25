import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Card, PageHeader, Button, Input, Modal, Badge } from "@/components/ui-kit";
import { useState } from "react";
import { Plus, Trash2, Copy, Webhook } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/api-keys")({ component: ApiKeysPage });

function ApiKeysPage() {
  const { apiKeys, addApiKey, deleteApiKey } = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [reveal, setReveal] = useState<Record<string, boolean>>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    addApiKey(name);
    toast.success("API key generated");
    setOpen(false); setName("");
  };

  return (
    <div>
      <PageHeader title="API & Webhooks" subtitle="Programmatic access and event delivery"
        actions={<Button onClick={() => setOpen(true)}><Plus className="w-4 h-4" />Create key</Button>} />

      <Card className="mb-4">
        <h3 className="font-display font-bold mb-3">API keys</h3>
        <div className="space-y-2">
          {apiKeys.map(k => (
            <div key={k.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><span className="font-medium">{k.name}</span><Badge tone={k.key.startsWith("sk_live") ? "destructive" : "info"}>{k.key.startsWith("sk_live") ? "Live" : "Sandbox"}</Badge></div>
                <div className="font-mono text-xs text-muted-foreground mt-1 truncate">{reveal[k.id] ? k.key : k.key.slice(0, 12) + "•••••••••••••••"}</div>
                <div className="text-[11px] text-muted-foreground mt-0.5">Created {format(new Date(k.createdAt), "MMM d, yyyy")}</div>
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" onClick={() => setReveal(r => ({ ...r, [k.id]: !r[k.id] }))}>{reveal[k.id] ? "Hide" : "Reveal"}</Button>
                <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(k.key); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={() => { deleteApiKey(k.id); toast.success("Revoked"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="font-display font-bold mb-3 flex items-center gap-2"><Webhook className="w-4 h-4" />Webhook endpoints</h3>
        <div className="space-y-2">
          {[
            { url: "https://api.billflow.io/webhooks/stripe", events: ["payment_intent.succeeded","invoice.paid"], status: "Active" },
            { url: "https://crm.acme.com/billflow", events: ["subscription.created","subscription.cancelled"], status: "Active" },
          ].map(w => (
            <div key={w.url} className="p-3 rounded-lg bg-secondary/40">
              <div className="flex items-center justify-between"><div className="font-mono text-xs truncate">{w.url}</div><Badge tone="success">{w.status}</Badge></div>
              <div className="flex flex-wrap gap-1 mt-2">{w.events.map(e => <Badge key={e} tone="info">{e}</Badge>)}</div>
            </div>
          ))}
        </div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Create API key">
        <form className="space-y-3" onSubmit={submit}>
          <Input placeholder="Key name (e.g. Production server)" value={name} onChange={e => setName(e.target.value)} />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Generate</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
