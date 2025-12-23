"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Send, Sparkles } from "lucide-react";

type Message = {
    role: "user" | "bot";
    content: string;
};

export default function ChatBox() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const socketRef = useRef<WebSocket | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const socket = new WebSocket("ws://127.0.0.1:2184/ws/chat");
        socketRef.current = socket;

        socket.onmessage = (event) => {
            setMessages((prev) => [
                ...prev,
                { role: "bot", content: event.data },
            ]);
        };

        return () => socket.close();
    }, []);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = () => {
        const socket = socketRef.current;

        if (!input.trim()) return;
        if (!socket) return;

        if (socket.readyState !== WebSocket.OPEN) {
            console.warn("WebSocket not ready:", socket.readyState);
            return;
        }

        socket.send(input);

        setMessages((prev) => [
            ...prev,
            { role: "user", content: input },
        ]);

        setInput("");
    };

    return (
        <div className="flex flex-col h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
            {/* Header */}
            <div className="border-b border-white/10 bg-black/20 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto px-6 py-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-lg font-semibold text-white">AI Assistant</h1>
                        <p className="text-xs text-slate-400">Always here to help</p>
                    </div>
                </div>
            </div>

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto px-4 py-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    {messages.length === 0 && (
                        <div className="flex items-center justify-center h-full">
                            <div className="text-center space-y-3">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-600/20 flex items-center justify-center border border-violet-500/20">
                                    <Sparkles className="w-8 h-8 text-violet-400" />
                                </div>
                                <h2 className="text-xl font-semibold text-white">Start a conversation</h2>
                                <p className="text-slate-400 text-sm">Ask me anything and I'll do my best to help</p>
                            </div>
                        </div>
                    )}

                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-4 duration-500`}
                        >
                            <div
                                className={`max-w-[80%] rounded-2xl px-5 py-4 ${msg.role === "user"
                                    ? "bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25"
                                    : "bg-white/5 text-slate-100 border border-white/10 backdrop-blur-xl"
                                    }`}
                            >
                                <div className="prose prose-invert prose-sm max-w-none prose-headings:text-white prose-p:text-slate-100 prose-a:text-violet-400 prose-strong:text-white prose-code:text-violet-300 prose-code:bg-black/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/10">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {msg.content}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="border-t border-white/10 bg-black/20 backdrop-blur-xl">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <div className="flex gap-3 items-end">
                        <div className="flex-1 relative">
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                                placeholder="Type your message..."
                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all backdrop-blur-xl"
                            />
                        </div>
                        <button
                            onClick={sendMessage}
                            disabled={!input.trim()}
                            className="h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-600 to-purple-600 text-white flex items-center justify-center hover:shadow-lg hover:shadow-violet-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none group"
                        >
                            <Send className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}