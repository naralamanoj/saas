import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Plan = {
  id: string;
  name: string;
  price: number;
  interval: "monthly" | "yearly";
  features: string[];
  active: boolean;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  createdAt: string;
  status: "active" | "churned" | "trial";
};

export type Subscription = {
  id: string;
  customerId: string;
  planId: string;
  status: "active" | "trialing" | "cancelled" | "past_due";
  startedAt: string;
  renewsAt: string;
};

export type Invoice = {
  id: string;
  number: string;
  customerId: string;
  amount: number;
  tax: number;
  status: "paid" | "open" | "overdue" | "draft";
  issuedAt: string;
  dueAt: string;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: "Super Admin" | "Owner" | "Billing Manager" | "Accountant" | "Member" | "Viewer";
  joinedAt: string;
};

export type Coupon = {
  id: string;
  code: string;
  percentOff: number;
  redemptions: number;
  expiresAt: string;
};

export type AuditLog = {
  id: string;
  actor: string;
  action: string;
  target: string;
  at: string;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  at: string;
  read: boolean;
  kind: "payment" | "invoice" | "subscription" | "system";
};

type State = {
  org: { name: string; logo: string; currency: string; country: string };
  plans: Plan[];
  customers: Customer[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  team: TeamMember[];
  coupons: Coupon[];
  audit: AuditLog[];
  notifications: Notification[];
  apiKeys: { id: string; name: string; key: string; createdAt: string }[];
};

type Actions = {
  updateOrg: (p: Partial<State["org"]>) => void;
  addPlan: (p: Omit<Plan, "id">) => void;
  updatePlan: (id: string, p: Partial<Plan>) => void;
  deletePlan: (id: string) => void;
  addCustomer: (c: Omit<Customer, "id" | "createdAt">) => void;
  updateCustomer: (id: string, c: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addSubscription: (s: Omit<Subscription, "id">) => void;
  updateSubscription: (id: string, s: Partial<Subscription>) => void;
  cancelSubscription: (id: string) => void;
  addInvoice: (i: Omit<Invoice, "id" | "number">) => void;
  updateInvoice: (id: string, i: Partial<Invoice>) => void;
  markInvoicePaid: (id: string) => void;
  deleteInvoice: (id: string) => void;
  addTeam: (m: Omit<TeamMember, "id" | "joinedAt">) => void;
  updateTeam: (id: string, m: Partial<TeamMember>) => void;
  removeTeam: (id: string) => void;
  addCoupon: (c: Omit<Coupon, "id" | "redemptions">) => void;
  deleteCoupon: (id: string) => void;
  log: (action: string, target: string) => void;
  markAllRead: () => void;
  pushNotification: (n: Omit<Notification, "id" | "at" | "read">) => void;
  addApiKey: (name: string) => void;
  deleteApiKey: (id: string) => void;
  reset: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);
const nowIso = () => new Date().toISOString();
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400000).toISOString();

const seed = (): State => {
  const plans: Plan[] = [
    { id: "p_starter", name: "Starter", price: 19, interval: "monthly", features: ["5 seats", "10k API calls", "Email support"], active: true },
    { id: "p_growth", name: "Growth", price: 79, interval: "monthly", features: ["25 seats", "200k API calls", "Priority support", "Webhooks"], active: true },
    { id: "p_scale", name: "Scale", price: 249, interval: "monthly", features: ["Unlimited seats", "2M API calls", "SLA", "SSO"], active: true },
    { id: "p_enterprise", name: "Enterprise", price: 999, interval: "monthly", features: ["Custom", "Dedicated CSM", "Compliance pack"], active: true },
  ];
  const customers: Customer[] = Array.from({ length: 12 }).map((_, i) => ({
    id: "c_" + uid(),
    name: ["Ava Chen","Liam Patel","Noah Garcia","Mia Schmidt","Ethan Rossi","Sofia Nakamura","Jonas Weber","Aisha Khan","Diego Alvarez","Hana Sato","Omar Haddad","Elena Costa"][i],
    email: `user${i + 1}@acme.io`,
    company: ["Acme","Globex","Initech","Umbrella","Stark","Wayne","Hooli","Pied Piper","Soylent","Massive","Vandelay","Wonka"][i] + " Inc",
    country: ["US","IN","DE","BR","JP","FR","CA","GB","AE","NL","ES","IT"][i],
    createdAt: daysFromNow(-Math.floor(Math.random() * 180)),
    status: i % 5 === 0 ? "trial" : i % 7 === 0 ? "churned" : "active",
  }));
  const subscriptions: Subscription[] = customers.slice(0, 9).map((c, i) => ({
    id: "s_" + uid(),
    customerId: c.id,
    planId: plans[i % plans.length].id,
    status: i % 6 === 0 ? "trialing" : i % 8 === 0 ? "past_due" : "active",
    startedAt: daysFromNow(-Math.floor(Math.random() * 120)),
    renewsAt: daysFromNow(Math.floor(Math.random() * 30) + 1),
  }));
  const invoices: Invoice[] = Array.from({ length: 18 }).map((_, i) => {
    const c = customers[i % customers.length];
    const plan = plans[i % plans.length];
    const amount = plan.price;
    return {
      id: "i_" + uid(),
      number: `INV-${String(2024000 + i).padStart(7, "0")}`,
      customerId: c.id,
      amount,
      tax: +(amount * 0.18).toFixed(2),
      status: (["paid","paid","paid","open","overdue","draft"] as const)[i % 6],
      issuedAt: daysFromNow(-Math.floor(Math.random() * 60)),
      dueAt: daysFromNow(Math.floor(Math.random() * 14) - 7),
    };
  });
  const team: TeamMember[] = [
    { id: uid(), name: "You", email: "you@billflow.io", role: "Owner", joinedAt: daysFromNow(-200) },
    { id: uid(), name: "Riya Mehta", email: "riya@billflow.io", role: "Billing Manager", joinedAt: daysFromNow(-90) },
    { id: uid(), name: "Tom Bauer", email: "tom@billflow.io", role: "Accountant", joinedAt: daysFromNow(-60) },
    { id: uid(), name: "Yuki Tanaka", email: "yuki@billflow.io", role: "Member", joinedAt: daysFromNow(-30) },
  ];
  const coupons: Coupon[] = [
    { id: uid(), code: "LAUNCH25", percentOff: 25, redemptions: 142, expiresAt: daysFromNow(30) },
    { id: uid(), code: "YEAR2026", percentOff: 15, redemptions: 38, expiresAt: daysFromNow(90) },
  ];
  const audit: AuditLog[] = Array.from({ length: 8 }).map((_, i) => ({
    id: uid(),
    actor: ["you@billflow.io","riya@billflow.io","system","tom@billflow.io"][i % 4],
    action: ["Updated plan pricing","Issued invoice","Refunded payment","Invited member","Rotated API key","Cancelled subscription","Login","Webhook delivery"][i],
    target: ["Growth","INV-0002001","INV-0002002","yuki@","sk_live_***","s_***","-","wh_***"][i],
    at: daysFromNow(-i),
  }));
  return {
    org: { name: "BillFlow Labs", logo: "", currency: "USD", country: "US" },
    plans, customers, subscriptions, invoices, team, coupons, audit,
    notifications: [
      { id: uid(), title: "Payment succeeded", body: "INV-0002001 paid by Acme Inc", at: daysFromNow(-0.02), read: false, kind: "payment" },
      { id: uid(), title: "Subscription renewing", body: "Growth plan renews in 3 days", at: daysFromNow(-0.5), read: false, kind: "subscription" },
      { id: uid(), title: "Invoice overdue", body: "INV-0002005 is 4 days overdue", at: daysFromNow(-1), read: true, kind: "invoice" },
    ],
    apiKeys: [
      { id: uid(), name: "Production", key: "sk_live_" + uid() + uid(), createdAt: daysFromNow(-60) },
      { id: uid(), name: "Sandbox", key: "sk_test_" + uid() + uid(), createdAt: daysFromNow(-10) },
    ],
  };
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...seed(),
      updateOrg: (p) => set({ org: { ...get().org, ...p } }),
      addPlan: (p) => { const np = { ...p, id: "p_" + uid() }; set({ plans: [...get().plans, np] }); get().log("Created plan", np.name); },
      updatePlan: (id, p) => set({ plans: get().plans.map(x => x.id === id ? { ...x, ...p } : x) }),
      deletePlan: (id) => set({ plans: get().plans.filter(x => x.id !== id) }),
      addCustomer: (c) => { const nc = { ...c, id: "c_" + uid(), createdAt: nowIso() }; set({ customers: [nc, ...get().customers] }); get().log("Added customer", nc.email); },
      updateCustomer: (id, c) => set({ customers: get().customers.map(x => x.id === id ? { ...x, ...c } : x) }),
      deleteCustomer: (id) => set({ customers: get().customers.filter(x => x.id !== id) }),
      addSubscription: (s) => { const ns = { ...s, id: "s_" + uid() }; set({ subscriptions: [ns, ...get().subscriptions] }); get().log("Created subscription", ns.id); },
      updateSubscription: (id, s) => set({ subscriptions: get().subscriptions.map(x => x.id === id ? { ...x, ...s } : x) }),
      cancelSubscription: (id) => { set({ subscriptions: get().subscriptions.map(x => x.id === id ? { ...x, status: "cancelled" } : x) }); get().log("Cancelled subscription", id); },
      addInvoice: (i) => {
        const num = `INV-${String(2024000 + get().invoices.length + 1).padStart(7, "0")}`;
        const ni = { ...i, id: "i_" + uid(), number: num };
        set({ invoices: [ni, ...get().invoices] });
        get().log("Issued invoice", num);
        get().pushNotification({ title: "Invoice issued", body: `${num} created`, kind: "invoice" });
      },
      updateInvoice: (id, i) => set({ invoices: get().invoices.map(x => x.id === id ? { ...x, ...i } : x) }),
      markInvoicePaid: (id) => {
        const inv = get().invoices.find(x => x.id === id);
        set({ invoices: get().invoices.map(x => x.id === id ? { ...x, status: "paid" } : x) });
        if (inv) get().pushNotification({ title: "Payment received", body: `${inv.number} marked as paid`, kind: "payment" });
      },
      deleteInvoice: (id) => set({ invoices: get().invoices.filter(x => x.id !== id) }),
      addTeam: (m) => { const nm = { ...m, id: uid(), joinedAt: nowIso() }; set({ team: [...get().team, nm] }); get().log("Invited member", nm.email); },
      updateTeam: (id, m) => set({ team: get().team.map(x => x.id === id ? { ...x, ...m } : x) }),
      removeTeam: (id) => set({ team: get().team.filter(x => x.id !== id) }),
      addCoupon: (c) => set({ coupons: [...get().coupons, { ...c, id: uid(), redemptions: 0 }] }),
      deleteCoupon: (id) => set({ coupons: get().coupons.filter(x => x.id !== id) }),
      log: (action, target) => set({ audit: [{ id: uid(), actor: "you@billflow.io", action, target, at: nowIso() }, ...get().audit].slice(0, 100) }),
      markAllRead: () => set({ notifications: get().notifications.map(n => ({ ...n, read: true })) }),
      pushNotification: (n) => set({ notifications: [{ ...n, id: uid(), at: nowIso(), read: false }, ...get().notifications].slice(0, 50) }),
      addApiKey: (name) => set({ apiKeys: [...get().apiKeys, { id: uid(), name, key: "sk_live_" + uid() + uid(), createdAt: nowIso() }] }),
      deleteApiKey: (id) => set({ apiKeys: get().apiKeys.filter(k => k.id !== id) }),
      reset: () => set(seed()),
    }),
    { name: "billflow-store", version: 1 }
  )
);

export const formatCurrency = (n: number, ccy = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: ccy, maximumFractionDigits: 0 }).format(n);
