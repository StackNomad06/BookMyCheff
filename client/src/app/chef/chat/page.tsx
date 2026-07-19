"use client";

import { ChatInterface } from "@/components/dashboard/chat";

export default function ChefChatPage() {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Messages</h2>
        <p className="text-[var(--muted-foreground)]">Manage conversations with your customers.</p>
      </div>
      <ChatInterface currentUserId="chef-1" />
    </div>
  );
}
