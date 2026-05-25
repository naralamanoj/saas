import { createFileRoute } from "@tanstack/react-router";
import { useStore, formatCurrency } from "@/lib/store";
import { Card, PageHeader, Stat, Badge } from "@/components/ui-kit";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Bar, BarChart, Cell, Pie, PieChart } from "recharts";
import { format, subMonths } from "date-fns";
import { ArrowUpRight, TrendingUp, Users, Receipt, Activity } from "lucide-react";

export const Route = createFileRoute("/")({ component: Dashboard });

function Dashboard() {
  const { invoices, subscriptions, customers, plans, notifications, org } = useStore();

  const mrr = subscriptions.filter(s => s.status === "active").reduce((sum, s) => {
    const p = plans.find(p => p.id === s.planId); return sum + (p ? (p.interval === "yearly" ? p.price / 12 : p.price) : 0);
  }, 0);
  const arr = mrr * 12;
  const paidThisMonth = invoices.filter(i => i.status === "paid").reduce((s, i) => s + i.amount + i.tax, 0);
  const churn = (customers.filter(c => c.status === "churned").length / Math.max(customers.length, 1)) * 100;

  const revenueSeries = Array.from({ length: 12 }).map((_, i) => {
    const d = subMonths(new Date(), 11 - i);
    const base = 12000 + i * 1800 + Math.sin(i) * 1500;
    return { month: format(d, "MMM"), revenue: Math.round(base), mrr: Math.round(base * 0.6) };
  });

  const planSplit = plans.map(p => ({
    name: p.name,
    value: subscriptions.filter(s => s.planId === p.id).length,
  })).filter(d => d.value > 0);

  const COLORS = ["var(--chart-1)","var(--chart-2)","var(--chart-3)","var(--chart-4)","var(--chart-5)"];

  return (
    <div>
      <PageHeader
        title={`Welcome back 👋`}
        subtitle={`Here's what's happening with ${org.name} today.`}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label="MRR" value={formatCurrency(mrr, org.currency)} hint="+12.4% MoM" />
        <Stat label="ARR" value={formatCurrency(arr, org.currency)} hint="+18.2% YoY" />
        <Stat label="Paid this month" value={formatCurrency(paidThisMonth, org.currency)} hint={`${invoices.filter(i=>i.status==='paid').length} invoices`} />
        <Stat label="Churn rate" value={`${churn.toFixed(1)}%`} hint="-0.6% vs last mo" accent={churn > 5 ? "down" : "up"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display font-bold">Revenue</h3>
              <p className="text-xs text-muted-foreground">Last 12 months</p>
            </div>
            <Badge tone="success"><ArrowUpRight className="w-3 h-3 mr-1 inline" />+24%</Badge>
          </div>
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="revenue" stroke="var(--chart-1)" fill="url(#g1)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="font-display font-bold mb-2">Plan distribution</h3>
          <p className="text-xs text-muted-foreground mb-4">Active subscriptions per plan</p>
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={planSplit} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={3}>
                  {planSplit.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-1">
            {planSplit.map((p, i) => (
              <div key={p.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />{p.name}</div>
                <span className="text-muted-foreground">{p.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-primary/15 grid place-items-center"><Users className="w-4 h-4 text-primary" /></div>
            <div><h3 className="font-display font-bold">Customers</h3><p className="text-xs text-muted-foreground">Latest sign-ups</p></div>
          </div>
          <div className="space-y-2">
            {customers.slice(0, 5).map(c => (
              <div key={c.id} className="flex items-center justify-between text-sm py-1">
                <div>
                  <div className="font-medium">{c.name}</div>
                  <div className="text-xs text-muted-foreground">{c.company}</div>
                </div>
                <Badge tone={c.status === "active" ? "success" : c.status === "trial" ? "info" : "neutral"}>{c.status}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-warning/15 grid place-items-center"><Receipt className="w-4 h-4 text-warning" /></div>
            <div><h3 className="font-display font-bold">Recent invoices</h3><p className="text-xs text-muted-foreground">Last issued</p></div>
          </div>
          <div className="space-y-2">
            {invoices.slice(0, 5).map(i => (
              <div key={i.id} className="flex items-center justify-between text-sm py-1">
                <div>
                  <div className="font-medium">{i.number}</div>
                  <div className="text-xs text-muted-foreground">{format(new Date(i.issuedAt), "MMM d, yyyy")}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium">{formatCurrency(i.amount + i.tax, org.currency)}</div>
                  <Badge tone={i.status === "paid" ? "success" : i.status === "overdue" ? "destructive" : i.status === "open" ? "warning" : "neutral"}>{i.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-success/15 grid place-items-center"><Activity className="w-4 h-4 text-success" /></div>
            <div><h3 className="font-display font-bold">Activity</h3><p className="text-xs text-muted-foreground">Real-time</p></div>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 5).map(n => (
              <div key={n.id} className="text-sm py-1">
                <div className="font-medium">{n.title}</div>
                <div className="text-xs text-muted-foreground">{n.body}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
