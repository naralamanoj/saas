import { createFileRoute } from "@tanstack/react-router";
import { useStore } from "@/lib/store";
import { Card, PageHeader, Badge } from "@/components/ui-kit";
import { format } from "date-fns";

export const Route = createFileRoute("/audit")({ component: AuditPage });

function AuditPage() {
  const { audit } = useStore();
  return (
    <div>
      <PageHeader title="Audit Logs" subtitle="Every billing action is recorded for compliance" />
      <Card className="p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-secondary/50 text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="text-left p-4">Actor</th><th className="text-left p-4">Action</th><th className="text-left p-4">Target</th><th className="text-left p-4">When</th></tr>
          </thead>
          <tbody>
            {audit.map(a => (
              <tr key={a.id} className="border-t border-border hover:bg-accent/40">
                <td className="p-4">{a.actor}</td>
                <td className="p-4"><Badge tone="info">{a.action}</Badge></td>
                <td className="p-4 font-mono text-xs">{a.target}</td>
                <td className="p-4 text-muted-foreground">{format(new Date(a.at), "MMM d, yyyy HH:mm")}</td>
              </tr>
            ))}
            {audit.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-muted-foreground">No activity yet.</td></tr>}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
