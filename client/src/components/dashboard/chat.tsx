"use client";

import * as React from "react";
import Image from "next/image";
import { Send, Paperclip, Search, Phone, Video, MoreVertical, ArrowLeft } from "lucide-react";
import { Conversation, Message } from "@/types";
import { Button } from "@/components/ui/button";
import { formatRelativeTime, cn } from "@/lib/utils";
import { api } from "@/lib/api";

const FALLBACK_CONVOS: Conversation[] = [
  { id: "c1", name: "Marcus Chen", avatar: "/placeholder.svg", online: true, lastMessage: "I can do a tasting menu!", lastTime: new Date().toISOString(), unread: 2, messages: [] },
  { id: "c2", name: "Sofia Rodriguez", avatar: "/placeholder.svg", online: false, lastMessage: "Perfect, see you Saturday!", lastTime: new Date().toISOString(), unread: 0, messages: [] },
];

export function ChatInterface({ currentUserId = "user-1" }: { currentUserId?: string }) {
  const [convos, setConvos] = React.useState<Conversation[]>(FALLBACK_CONVOS);
  const [activeId, setActiveId] = React.useState(FALLBACK_CONVOS[0]?.id ?? "");
  const [draft, setDraft] = React.useState("");
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  const active = convos.find((c) => c.id === activeId)!;

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [active.messages.length, activeId]);

  const send = () => {
    if (!draft.trim()) return;
    const msg: Message = {
      id: `m-${Date.now()}`,
      conversationId: activeId,
      senderId: currentUserId,
      text: draft,
      createdAt: new Date().toISOString(),
    };
    setConvos((prev) =>
      prev.map((c) => (c.id === activeId ? { ...c, messages: [...c.messages, msg], lastMessage: draft } : c))
    );
    setDraft("");
  };

  return (
    <div className="grid h-[calc(100vh-9rem)] grid-cols-1 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-premium md:grid-cols-[320px_1fr]">
      {/* Conversation list */}
      <div className={cn("flex flex-col border-r border-[var(--border)]", mobileOpen && "hidden md:flex")}>
        <div className="border-b border-[var(--border)] p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <input placeholder="Search conversations…" className="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {convos.map((c) => (
            <button
              key={c.id}
              onClick={() => { setActiveId(c.id); setMobileOpen(true); }}
              className={cn(
                "flex w-full items-center gap-3 border-b border-[var(--border)] p-4 text-left transition-colors hover:bg-[var(--secondary)]",
                activeId === c.id && "bg-[var(--secondary)]"
              )}
            >
              <div className="relative">
                <Image src={c.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&size=128&background=random&color=fff&rounded=true`} alt={c.name} width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                {c.online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[var(--card)] bg-[var(--success)]" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-semibold">{c.name}</p>
                  <span className="text-[11px] text-[var(--muted-foreground)]">{formatRelativeTime(c.lastTime)}</span>
                </div>
                <p className="truncate text-xs text-[var(--muted-foreground)]">{c.lastMessage}</p>
              </div>
              {c.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--primary)] px-1.5 text-[11px] font-bold text-[var(--primary-foreground)]">{c.unread}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Chat window */}
      <div className={cn("flex flex-col", !mobileOpen && "hidden md:flex")}>
        <div className="flex items-center gap-3 border-b border-[var(--border)] p-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(false)}><ArrowLeft className="h-5 w-5" /></Button>
          <div className="relative">
            <Image src={active.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(active.name)}&size=128&background=random&color=fff&rounded=true`} alt={active.name} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
            {active.online && <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[var(--card)] bg-[var(--success)]" />}
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{active.name}</p>
            <p className="text-xs text-[var(--muted-foreground)]">{active.online ? "Online" : "Offline"}</p>
          </div>
          <Button variant="ghost" size="icon"><Phone className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon"><Video className="h-5 w-5" /></Button>
          <Button variant="ghost" size="icon"><MoreVertical className="h-5 w-5" /></Button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[var(--background)] p-4">
          {active.messages.map((m) => {
            const mine = m.senderId === currentUserId;
            return (
              <div key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm shadow-sm",
                  mine ? "rounded-br-md bg-[var(--primary)] text-[var(--primary-foreground)]" : "rounded-bl-md bg-[var(--card)] border border-[var(--border)]"
                )}>
                  <p>{m.text}</p>
                  <p className={cn("mt-1 text-[10px]", mine ? "text-white/70" : "text-[var(--muted-foreground)]")}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 border-t border-[var(--border)] p-3">
          <Button variant="ghost" size="icon"><Paperclip className="h-5 w-5" /></Button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Type a message…"
            className="h-11 flex-1 rounded-full border border-[var(--border)] bg-[var(--background)] px-4 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]"
          />
          <Button size="icon" className="h-11 w-11 rounded-full" onClick={send}><Send className="h-5 w-5" /></Button>
        </div>
      </div>
    </div>
  );
}
