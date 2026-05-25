import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Card, PageHeader, Button, Input, Select, Modal, Badge } from "@/components/ui-kit";
import { useState } from "react";
import { UserPlus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export const Route = createFileRoute("/team")({ component: TeamPage });

const ROLES = ["Super Admin","Owner","Billing Manager","Accountant","Member","Viewer"] as const;

function TeamPage() {
  const { team, addTeam, updateTeam, removeTeam } = useStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", role: "Member" as typeof ROLES[number] });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.email) return;
    addTeam(form);
    toast.success(`Invite sent to ${form.email}`);
    setOpen(false); setForm({ name: "", email: "", role: "Member" });
  };

  return (
    <div>
      <PageHeader title="Team" subtitle="Members, roles & permissions"
        actions={<Button onClick={() => setOpen(true)}><UserPlus className="w-4 h-4" />Invite member</Button>} />

      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="text-left p-4">Member</th><th className="text-left p-4">Role</th><th className="text-left p-4">Joined</th><th className="text-right p-4">Actions</th></tr>
          </thead>
          <tbody>
            {team.map(m => (
              <tr key={m.id} className="border-t border-border hover:bg-accent/40">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-brand grid place-items-center text-sm font-semibold text-primary-foreground">{m.name.split(" ").map(s=>s[0]).slice(0,2).join("")}</div>
                    <div><div className="font-medium">{m.name}</div><div className="text-xs text-muted-foreground">{m.email}</div></div>
                  </div>
                </td>
                <td className="p-4">
                  <Select value={m.role} onChange={e => updateTeam(m.id, { role: e.target.value as any })} className="!h-8 !text-xs w-40">
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </Select>
                </td>
                <td className="p-4 text-muted-foreground">{format(new Date(m.joinedAt), "MMM d, yyyy")}</td>
                <td className="p-4 text-right">
                  <Button variant="ghost" size="sm" onClick={() => { removeTeam(m.id); toast.success("Member removed"); }}><Trash2 className="w-3.5 h-3.5" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title="Invite team member">
        <form className="space-y-3" onSubmit={submit}>
          <Input placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          <Input type="email" placeholder="email@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
          <Select value={form.role} onChange={e => setForm({ ...form, role: e.target.value as any })}>
            {ROLES.map(r => <option key={r}>{r}</option>)}
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Send invite</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
