export type DemoRole = "Admin" | "Manager" | "Sales Executive" | "Inventory Staff" | "Customer";

export type DemoSession = {
  email: string;
  role: DemoRole;
  name: string;
};

export const DEMO_CREDENTIALS: { role: DemoRole; email: string; password: string }[] = [
  { role: "Admin", email: "admin@revora.demo", password: "Admin@123" },
  { role: "Manager", email: "manager@revora.demo", password: "Manager@123" },
  { role: "Sales Executive", email: "sales@revora.demo", password: "Sales@123" },
  { role: "Inventory Staff", email: "inventory@revora.demo", password: "Inventory@123" },
  { role: "Customer", email: "customer@revora.demo", password: "Customer@123" },
];

const STORAGE_KEY = "revora-demo-session-v1";

export function getDemoSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as DemoSession;
  } catch {
    return null;
  }
}

export function loginDemo(email: string, password: string): DemoSession | null {
  const match = DEMO_CREDENTIALS.find(
    (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password,
  );
  if (!match) return null;
  const session: DemoSession = {
    email: match.email,
    role: match.role,
    name: match.role === "Customer" ? "Demo Customer" : `${match.role} Demo`,
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }
  return session;
}

export function logoutDemo() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

export function resetDemoSession() {
  logoutDemo();
}

export function dashboardPathForRole(role: DemoRole): string {
  return role === "Customer" ? "/customer" : "/admin";
}