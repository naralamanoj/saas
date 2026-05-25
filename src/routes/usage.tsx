import { createFileRoute } from "@tanstack/react-router";
import { Card, PageHeader, Stat } from "@/components/ui-kit";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";

export const Route = createFileRoute("/usage")({ component: UsagePage });

function UsagePage() {
  const series = Array.from({ length: 30 }).map((_, i) => ({
    day: i + 1,
    api: Math.round(5000 + Math.sin(i / 3) * 1500 + Math.random() * 800),
    storage: Math.round(40 + i * 0.8 + Math.random() * 2),
  }));

  const metrics = [
    { label: "API calls", value: "1.42M", limit: "2M", pct: 71 },
    { label: "Seats used", value: "23", limit: "25", pct: 92 },
    { label: "Storage", value: "68 GB", limit: "100 GB", pct: 68 },
    { label: "Webhooks", value: "8.4k", limit: "20k", pct: 42 },
  ];

  return (
    <div>
      <PageHeader title="Usage & Metering" subtitle="Track consumption, set alerts, project overage" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {metrics.map(m => (
          <Card key={m.label}>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{m.label}</div>
            <div className="mt-2 flex items-baseline gap-2">
              <div className="text-2xl font-display font-bold">{m.value}</div>
              <div className="text-xs text-muted-foreground">/ {m.limit}</div>
            </div>
            <div className="mt-3 h-2 rounded-full bg-secondary overflow-hidden">
              <div className="h-full bg-gradient-brand" style={{ width: `${m.pct}%` }} />
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{m.pct}% used</div>
          </Card>
        ))}
      </div>

      <Card>
        <h3 className="font-display font-bold mb-4">API consumption — last 30 days</h3>
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={series}>
              <defs>
                <linearGradient id="ug" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.6} />
                  <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="day" stroke="var(--muted-foreground)" fontSize={11} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Area type="monotone" dataKey="api" stroke="var(--chart-2)" fill="url(#ug)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
