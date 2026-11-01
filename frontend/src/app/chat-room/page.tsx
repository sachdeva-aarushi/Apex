import { Metadata } from "next";
import { ChatRoom } from "@/components/chat-room/ChatRoom";

export const metadata: Metadata = {
  title: "Chat Room • APEX",
  description: "Real-time group notification and chat room powered by open-source NTFY pub-sub.",
};

export default function ChatRoomPage() {
  return (
    <main className="min-h-screen bg-[#080809] text-white">
      <ChatRoom />
    </main>
  );
}

