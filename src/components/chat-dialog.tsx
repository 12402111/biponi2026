import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageCircle, Mic, MicOff, Send } from "lucide-react";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { useLanguage } from "./language-context";
import type { Listing, Person, Role } from "../lib/market";
import type { UpdateFn } from "./market-ui";

type Recognition = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void; stop: () => void };
const roleStyle: Record<Role, string> = { farmer: "bg-emerald-100 text-emerald-900", buyer: "bg-amber-100 text-amber-900", driver: "bg-sky-100 text-sky-900" };
const roleLabel: Record<Role, string> = { farmer: "Farmer", buyer: "Buyer", driver: "Driver" };

export function Thread({ listing: l, me, update }: { listing: Listing; me: Person; update: UpdateFn }) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [voiceLang, setVoiceLang] = useState<"bn-BD" | "en-US">(language === "bn" ? "bn-BD" : "en-US");
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const rec = useRef<Recognition | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [open, l.messages.length]);
  useEffect(() => () => rec.current?.stop(), []);
  const post = (value: string, voice = false) => {
    const v = value.trim(); if (!v) return;
    update(l.id, (x) => ({ ...x, messages: [...x.messages, { from: me.name, role: me.role, text: voice ? `🎙️ ${v}` : v }] }));
  };
  function send(e: FormEvent) { e.preventDefault(); post(text); setText(""); }
  function toggleVoice() {
    setVoiceError("");
    if (listening) { rec.current?.stop(); return; }
    const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
    const Ctor = w["SpeechRecognition"] ?? w["webkitSpeechRecognition"];
    if (!Ctor) { setVoiceError("Voice typing is not supported in this browser. Try Chrome."); return; }
    const r = new Ctor(); r.lang = voiceLang; r.interimResults = false;
    r.onresult = (e) => { const said = Array.from(e.results).map((x) => x[0]?.transcript ?? "").join(" "); post(said, true); };
    r.onend = () => setListening(false);
    r.onerror = () => { setListening(false); setVoiceError("Couldn't hear you. Allow the microphone and try again."); };
    rec.current = r; r.start(); setListening(true);
  }
  return <>
    <div className="border-t pt-2"><Button variant="ghost" size="sm" className="w-full justify-start px-0 text-muted-foreground" onClick={() => setOpen(true)}><MessageCircle />{t("Discussion · ")}{t(l.messages.length)}</Button></div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex h-[85vh] max-h-[640px] flex-col gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="border-b p-4 text-left"><div className="flex items-center gap-3"><img src={l.image} alt="" className="size-11 rounded-full object-cover" /><div className="min-w-0"><DialogTitle className="truncate font-display text-lg">{t(l.crop)}</DialogTitle><DialogDescription>{t("Farmer, buyer and driver chat")}</DialogDescription></div></div></DialogHeader>
        <div className="flex-1 space-y-3 overflow-y-auto bg-muted/40 p-4">
          {l.messages.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">{t("No replies yet.")}</p>}
          {l.messages.map((m, i) => { const mine = m.from === me.name; return <div key={i} className={`flex ${mine ? "justify-end" : "justify-start"}`}><div className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-xs ${mine ? "rounded-br-sm bg-primary text-primary-foreground" : `rounded-bl-sm ${roleStyle[m.role]}`}`}>{!mine && <p className="mb-0.5 text-[11px] font-semibold opacity-80">{t(m.from)} · {t(roleLabel[m.role])}</p>}<p className="leading-relaxed">{t(m.text)}{m.price ? ` · ${t(`৳${m.price}`)}` : ""}</p></div></div>; })}
          <div ref={end} />
        </div>
        <div className="space-y-2 border-t p-3">
          <div className="flex items-center gap-2 text-xs"><span className="text-muted-foreground">{t("Voice language")}</span>{(["bn-BD", "en-US"] as const).map((v) => <button key={v} type="button" onClick={() => setVoiceLang(v)} className={`rounded-full border px-2.5 py-0.5 ${voiceLang === v ? "border-primary bg-primary/10 text-primary" : ""}`}>{v === "bn-BD" ? "বাংলা" : "English"}</button>)}{listening && <span className="ml-auto animate-pulse font-medium text-destructive">{t("Listening…")}</span>}</div>
          {voiceError && <p role="alert" className="text-xs text-destructive">{t(voiceError)}</p>}
          <form onSubmit={send} className="flex gap-2">
            <Button type="button" size="icon" variant={listening ? "destructive" : "outline"} onClick={toggleVoice} aria-label={t(listening ? "Stop voice message" : "Speak a message")}>{listening ? <MicOff /> : <Mic />}</Button>
            <input aria-label={t(`Reply about ${l.crop}`)} value={text} onChange={(e) => setText(e.target.value)} placeholder={t("Write a reply…")} className="w-full min-w-0 rounded-full border border-input bg-background px-4 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-ring" />
            <Button type="submit" size="icon" className="rounded-full" aria-label={t("Send reply")}><Send /></Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  </>;
}
