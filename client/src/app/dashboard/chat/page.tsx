"use client";

import { ChatInterface } from "@/components/dashboard/chat";

export default function ChatPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Messages</h2>
        <p className="text-[var(--muted-foreground)]">Chat with your chefs in real time.</p>
      </div>
      <ChatInterface currentUserId="user-1" />
    </div>
  );
}
