import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, CreditCard, FileText, BarChart3, Receipt,
  Settings, Webhook, KeyRound, ShieldCheck, Bell, Search, Sparkles, Layers
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useState } from "react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/subscriptions", label: "Subscriptions", icon: Layers },
  { to: "/plans", label: "Plans", icon: CreditCard },
  { to: "/invoices", label: "Invoices", icon: FileText },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/usage", label: "Usage & Metering", icon: Sparkles },
  { to: "/coupons", label: "Tax & Coupons", icon: Receipt },
  { to: "/team", label: "Team", icon: Users },
  { to: "/api-keys", label: "API & Webhooks", icon: KeyRound },
  { to: "/audit", label: "Audit Logs", icon: ShieldCheck },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppShell() {
  const path = useRouterState({ select: s => s.location.pathname });
  const notifications = useStore(s => s.notifications);
  const markAllRead = useStore(s => s.markAllRead);
  const org = useStore(s => s.org);
  const [openNotif, setOpenNotif] = useState(false);
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="hidden lg:flex w-64 flex-col bg-sidebar border-r border-sidebar-border sticky top-0 h-screen">
        <Link to="/" className="flex items-center gap-2 px-5 h-16 border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-gradient-brand grid place-items-center shadow-glow">
            <Webhook className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <div className="font-display font-bold text-sm leading-none">BillFlow</div>
            <div className="text-[10px] text-muted-foreground mt-1">{org.name}</div>
          </div>
        </Link>
        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {nav.map(item => {
            const Icon = item.icon;
            const active = path === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  active ? "bg-sidebar-accent text-foreground shadow-glow" : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <div className="rounded-lg p-3 bg-gradient-brand text-primary-foreground">
            <div className="text-xs font-semibold">Pro tip</div>
            <div className="text-[11px] opacity-90 mt-1">Connect Stripe to auto-collect payments and reconcile invoices.</div>
          </div>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/70 backdrop-blur-xl flex items-center gap-4 px-4 lg:px-8">
          <div className="lg:hidden font-display font-bold">BillFlow</div>
          <div className="flex-1 max-w-md relative hidden md:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="Search invoices, customers, plans…"
              className="w-full h-10 pl-9 pr-3 rounded-lg bg-input border border-border text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => { setOpenNotif(v => !v); if (unread) markAllRead(); }}
                className="relative w-10 h-10 grid place-items-center rounded-lg hover:bg-accent transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unread > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-destructive" />
                )}
              </button>
              {openNotif && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl glass border border-border shadow-2xl p-2 z-50">
                  <div className="px-3 py-2 text-xs font-semibold text-muted-foreground">Notifications</div>
                  {notifications.length === 0 && <div className="p-4 text-sm text-muted-foreground">All clear.</div>}
                  {notifications.slice(0, 8).map(n => (
                    <div key={n.id} className="px-3 py-2 rounded-lg hover:bg-accent">
                      <div className="text-sm font-medium">{n.title}</div>
                      <div className="text-xs text-muted-foreground">{n.body}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="w-9 h-9 rounded-full bg-gradient-brand grid place-items-center text-sm font-semibold text-primary-foreground">YO</div>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
