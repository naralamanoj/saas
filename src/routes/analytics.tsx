import { createFileRoute } from "@tanstack/react-router";
import { useStore, formatCurrency } from "@/lib/store";
import { Card, PageHeader, Stat } from "@/components/ui-kit";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Line, LineChart, Legend } from "recharts";
import { format, subMonths } from "date-fns";

export const Route = createFileRoute("/analytics")({ component: AnalyticsPage });

function AnalyticsPage() {
  const { invoices, customers, subscriptions, plans, org } = useStore();

  const mrr = subscriptions.filter(s => s.status === "active").reduce((sum, s) => {
    const p = plans.find(p => p.id === s.planId); return sum + (p ? (p.interval === "yearly" ? p.price/12 : p.price) : 0);
  }, 0);
  const ltv = mrr * 24 / Math.max(customers.length, 1);
  const churn = (customers.filter(c => c.status === "churned").length / Math.max(customers.length, 1)) * 100;

  const series = Array.from({ length: 12 }).map((_, i) => {
    const d = subMonths(new Date(), 11 - i);
    return {
      month: format(d, "MMM"),
      mrr: Math.round(10000 + i * 1500 + Math.sin(i) * 800),
      newCustomers: Math.round(8 + Math.random() * 15),
      churned: Math.round(2 + Math.random() * 4),
    };
  });

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Revenue, growth & retention" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label="MRR" value={formatCurrency(mrr, org.currency)} hint="+12.4%" />
        <Stat label="ARR" value={formatCurrency(mrr * 12, org.currency)} hint="+18.2%" />
        <Stat label="LTV" value={formatCurrency(ltv, org.currency)} />
        <Stat label="Churn" value={`${churn.toFixed(1)}%`} accent={churn > 5 ? "down" : "up"} hint="-0.6%" />
      </div>

      <Card className="mb-6">
        <h3 className="font-display font-bold mb-4">MRR growth</h3>
        <div className="h-72">
          <ResponsiveContainer>
            <LineChart data={series}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Line type="monotone" dataKey="mrr" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h3 className="font-display font-bold mb-4">Customer growth vs churn</h3>
        <div className="h-72">
          <ResponsiveContainer>
            <BarChart data={series}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} />
              <YAxis stroke="var(--muted-foreground)" fontSize={11} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} />
              <Legend />
              <Bar dataKey="newCustomers" name="New" fill="var(--chart-3)" radius={[6,6,0,0]} />
              <Bar dataKey="churned" name="Churned" fill="var(--chart-5)" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
