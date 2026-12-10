import { useState, type FormEvent } from "react";
import { ShoppingBasket, Tractor, Truck } from "lucide-react";
import { useMarket } from "./market-context";
import { useLanguage } from "./language-context";
import { Button } from "./ui/button";
import { field } from "./market-ui";
import geography from "../data/bangladesh-map.json";
import type { Role } from "../lib/market";

const roles: { value: Role; label: string; icon: typeof Tractor }[] = [
  { value: "farmer", label: "Farmer", icon: Tractor }, { value: "buyer", label: "Buyer", icon: ShoppingBasket }, { value: "driver", label: "Driver", icon: Truck },
];
export function AuthPanel() {
  const { t } = useLanguage();
  const { signIn, signUp } = useMarket();
  const [mode, setMode] = useState<"in" | "up">("up");
  const [role, setRole] = useState<Role>("farmer");
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [pin, setPin] = useState("");
  const [location, setLocation] = useState(geography.districts[0]?.name ?? "Dhaka");
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^01\d{9}$/.test(phone)) return setError("Enter an 11-digit phone number starting with 01");
    if (!/^\d{4}$/.test(pin)) return setError("PIN must be 4 digits");
    if (mode === "up" && !name.trim()) return setError("Enter your name");
    setError((mode === "in" ? signIn(phone, pin) : signUp({ name: name.trim(), role, location, phone, pin })) ?? "");
  };
  return <div className="mx-auto max-w-md rounded-lg border bg-card p-6">
    <div className="mb-5 grid grid-cols-2 gap-1 rounded-md bg-muted p-1 text-sm font-medium">
      {(["up", "in"] as const).map((m) => <button key={m} type="button" onClick={() => { setMode(m); setError(""); }} className={`rounded py-2 ${mode === m ? "bg-background shadow-xs" : "text-muted-foreground"}`}>{t(m === "up" ? "Sign up" : "Log in")}</button>)}
    </div>
    <form onSubmit={submit} className="space-y-3">
      {mode === "up" && <>
        <div className="grid grid-cols-3 gap-2">{roles.map((r) => <button key={r.value} type="button" onClick={() => setRole(r.value)} className={`flex flex-col items-center gap-1 rounded-md border p-3 text-xs font-medium ${role === r.value ? "border-primary bg-primary/10 text-primary" : ""}`}><r.icon className="size-5" />{t(r.label)}</button>)}</div>
        <label className="block text-xs font-medium">{t("Name")}<input value={name} onChange={(e) => setName(e.target.value)} className={`${field} mt-1`} /></label>
        <label className="block text-xs font-medium">{t("District")}<select value={location} onChange={(e) => setLocation(e.target.value)} className={`${field} mt-1`}>{geography.districts.map((d) => <option key={d.id} value={d.name}>{t(d.name)}</option>)}</select></label>
      </>}
      <label className="block text-xs font-medium">{t("Phone number")}<input inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className={`${field} mt-1`} /></label>
      <label className="block text-xs font-medium">{t("4-digit PIN")}<input type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} className={`${field} mt-1`} /></label>
      {error && <p role="alert" className="text-xs text-destructive">{t(error)}</p>}
      <Button type="submit" className="w-full">{t(mode === "up" ? "Create account" : "Log in")}</Button>
    </form>
  </div>;
}
