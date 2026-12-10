import { createContext, useContext, useState, type ReactNode } from "react";
import { initialListings } from "./mock-data";
import { people, type Listing, type Person, type Role } from "../lib/market";

export type Account = Person & { phone: string; pin: string };
function useMarketState() {
  const [role, setRole] = useState<Role>("buyer");
  const [identity, setIdentity] = useState("B001");
  const [listings, setListings] = useState<Listing[]>(initialListings);
  const [demoMode, setDemoMode] = useState(true);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const demoIds = new Set(initialListings.map((l) => l.id));
  const signUp = (a: Omit<Account, "id">) => {
    if (accounts.some((x) => x.phone === a.phone)) return "This phone number is already registered";
    const id = `U${String(accounts.length + 1).padStart(3, "0")}`;
    const account = { ...a, id };
    people.push({ id, name: a.name, role: a.role, location: a.location });
    setAccounts((xs) => [...xs, account]);
    setUserId(id); setRole(a.role); setIdentity(id);
    return null;
  };
  const signIn = (phone: string, pin: string) => {
    const a = accounts.find((x) => x.phone === phone && x.pin === pin);
    if (!a) return "Wrong phone number or PIN";
    setUserId(a.id); setRole(a.role); setIdentity(a.id);
    return null;
  };
  const signOut = () => setUserId(null);
  const visibleListings = demoMode ? listings : listings.filter((l) => !demoIds.has(l.id));
  return { role, setRole, identity, setIdentity, listings, setListings, demoMode, setDemoMode, accounts, userId, signUp, signIn, signOut, visibleListings };
}
const MarketContext = createContext<ReturnType<typeof useMarketState> | null>(null);
export function MarketProvider({ children }: { children: ReactNode }) {
  const value = useMarketState();
  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
}
export function useMarket() {
  const value = useContext(MarketContext);
  if (!value) throw new Error("MarketProvider required");
  return value;
}
