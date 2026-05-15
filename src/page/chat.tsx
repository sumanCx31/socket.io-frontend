import { useEffect, useState } from "react";
import socket from "../config/socket";

type Message = {
  _id?: string;
  message: string;
  sender?: string;
};

const Chat = () => {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  // ===============================
  // LOAD HISTORY
  // ===============================
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch("http://localhost:9009/api/v1/chat");
        const data = await res.json();
        setMessages(data.data || []);
      } catch (err) {
        console.log("History error:", err);
      }
    };

    fetchHistory();
  }, []);

  // ===============================
  // SOCKET LISTENER
  // ===============================
  useEffect(() => {
    const handleMessage = (data: Message) => {
      setMessages((prev) => {
        const exists = data._id && prev.some((m) => m._id === data._id);
        if (exists) return prev;

        return [...prev, data];
      });
    };

    socket.on("receive_message", handleMessage);

    return () => {
      socket.off("receive_message", handleMessage);
    };
  }, []);

  // ===============================
  // SEND MESSAGE
  // ===============================
  const sendMessage = () => {
    if (!text.trim()) return;

    const msg = {
      message: text,
      sender: "me",
    };

    socket.emit("send_message", msg);

    setText("");
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-b from-gray-100 to-gray-200">

      {/* HEADER */}
      <div className="p-4 bg-white shadow font-bold flex items-center gap-2">
        💬 Messenger Chat
      </div>

      {/* MESSAGES */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">

        {messages.map((m, i) => {
          const isMe = m.sender === "me";

          return (
            <div
              key={m._id || i}
              className={`flex items-end gap-2 ${
                isMe ? "justify-end" : "justify-start"
              }`}
            >
              {/* LEFT AVATAR (OTHER USER) */}
              {!isMe && (
                <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center text-white text-sm">
                  👤
                </div>
              )}

              {/* MESSAGE BUBBLE */}
              <div
                className={`px-3 py-2 rounded-2xl max-w-xs shadow text-sm
                ${
                  isMe
                    ? "bg-blue-600 text-white rounded-br-none"
                    : "bg-white text-gray-800 rounded-bl-none"
                }`}
              >
                {m.message}
              </div>

              {/* RIGHT AVATAR (YOU) */}
              {isMe && (
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm">
                  ME
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* INPUT AREA */}
      <div className="p-3 bg-white flex gap-2 border-t">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="flex-1 border p-2 rounded-full px-4 outline-none"
          placeholder="Type a message..."
        />

        <button
          onClick={sendMessage}
          className="bg-blue-600 text-white px-5 rounded-full hover:bg-blue-700"
        >
          ➤
        </button>
      </div>
    </div>
  );
};

export default Chat;