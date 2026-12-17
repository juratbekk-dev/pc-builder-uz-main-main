import { useState, useRef, useEffect } from "react";
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Plus,
  History,
  Sparkles,
  Trash2
} from "lucide-react";
import { sendMessageToAI } from "@/lib/gemini";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { 
  AIChatConversation, 
  AIChatMessage, 
  getUserConversations, 
  saveConversation, 
  deleteConversation, 
  createNewConversation,
  generateTitleFromMessage 
} from "@/data/aiChatStorage";

export default function Chatbot() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id || user?.uid;

  const [isOpen, setIsOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [conversations, setConversations] = useState<AIChatConversation[]>([]);
  const [activeChat, setActiveChat] = useState<AIChatConversation | null>(null);
  
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversations
  useEffect(() => {
    const loaded = getUserConversations(userId);
    setConversations(loaded);
    if (loaded.length > 0) {
      setActiveChat(loaded[0]);
    } else {
      const newChat = createNewConversation(userId, "Yangi suhbat");
      setActiveChat(newChat);
    }
  }, [userId, isOpen]);

  // Listen for history update events
  useEffect(() => {
    const handleUpdate = () => {
      setConversations(getUserConversations(userId));
    };
    window.addEventListener("pc_builder_ai_history_updated", handleUpdate);
    return () => window.removeEventListener("pc_builder_ai_history_updated", handleUpdate);
  }, [userId]);

  // Scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [activeChat?.messages, isLoading, isOpen]);

  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
    };
    window.addEventListener("pc_builder_open_chatbot", handleOpen);
    return () => window.removeEventListener("pc_builder_open_chatbot", handleOpen);
  }, []);

  const handleStartNewChat = () => {
    const newChat = createNewConversation(userId, "Yangi suhbat");
    setActiveChat(newChat);
    setHistoryOpen(false);
  };

  const handleSelectConversation = (chat: AIChatConversation) => {
    setActiveChat(chat);
    setHistoryOpen(false);
  };

  const handleDeleteConversation = (e: React.MouseEvent, chat: AIChatConversation) => {
    e.stopPropagation();
    deleteConversation(userId, chat.id);
    const remaining = getUserConversations(userId);
    setConversations(remaining);
    if (activeChat?.id === chat.id) {
      if (remaining.length > 0) {
        setActiveChat(remaining[0]);
      } else {
        handleStartNewChat();
      }
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput("");

    let current = activeChat;
    if (!current) {
      current = createNewConversation(userId, generateTitleFromMessage(userText));
    }

    const timestamp = new Date().toISOString();
    const newUserMsg: AIChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: userText,
      timestamp,
    };

    let newTitle = current.title;
    if (current.messages.length === 0 || current.title === "Yangi suhbat") {
      newTitle = generateTitleFromMessage(userText);
    }

    const updatedMessages = [...current.messages, newUserMsg];
    const updatedChat: AIChatConversation = {
      ...current,
      title: newTitle,
      updatedAt: timestamp,
      messages: updatedMessages,
    };

    setActiveChat(updatedChat);
    saveConversation(userId, updatedChat);
    setIsLoading(true);

    try {
      const history = current.messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const aiResponse = await sendMessageToAI(userText, history, language);

      const aiMsg: AIChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "ai",
        content: aiResponse,
        timestamp: new Date().toISOString(),
      };

      const finalChat: AIChatConversation = {
        ...updatedChat,
        updatedAt: aiMsg.timestamp,
        messages: [...updatedMessages, aiMsg],
      };

      setActiveChat(finalChat);
      saveConversation(userId, finalChat);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: isOpen ? 0 : 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/25 flex items-center justify-center transition-shadow hover:shadow-primary/40"
      >
        <Sparkles className="absolute top-2 right-2 h-3 w-3 text-white animate-pulse" />
        <MessageSquare className="h-6 w-6" />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 w-[360px] sm:w-[420px] h-[600px] max-h-[85vh] flex flex-col bg-card border border-border/60 rounded-2xl shadow-2xl overflow-hidden glass-strong"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-3.5 py-3 border-b border-border/50 bg-secondary/40">
              <div className="flex items-center gap-2 overflow-hidden flex-1">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4 text-primary-foreground" />
                </div>
                <div className="overflow-hidden">
                  <h3 className="text-xs font-bold text-foreground truncate">
                    {activeChat ? activeChat.title : t("chat.title")}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                    </span>
                    <p className="text-[10px] text-muted-foreground leading-none">{t("chat.online")}</p>
                  </div>
                </div>
              </div>

              {/* Header Action Buttons: "📜 Istoriya", "+", "X" */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setHistoryOpen(!historyOpen)}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition-all ${
                    historyOpen
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-secondary/60 text-foreground border-border/60 hover:bg-secondary"
                  }`}
                  title="📜 Istoriya"
                >
                  <History className="h-3.5 w-3.5 text-primary group-hover:text-primary-foreground" />
                  <span>Istoriya</span>
                </button>

                <button
                  onClick={handleStartNewChat}
                  className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg transition-colors"
                  title="New Chat"
                >
                  <Plus className="h-4 w-4" />
                </button>

                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* History Overlay Drawer */}
            <AnimatePresence>
              {historyOpen && (
                <motion.div
                  initial={{ opacity: 0, x: "100%" }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: "100%" }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-x-0 top-[53px] bottom-0 bg-card/95 border-t border-border/50 z-20 flex flex-col p-3 backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-border/40 mb-2">
                    <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                      <History className="h-4 w-4 text-primary" /> 📜 Suhbatlar tarixi
                    </span>
                    <button
                      onClick={handleStartNewChat}
                      className="text-[10px] font-bold px-2 py-1 rounded-md bg-primary text-primary-foreground flex items-center gap-1"
                    >
                      <Plus className="h-3 w-3" /> Yangi suhbat
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin">
                    {conversations.length === 0 ? (
                      <div className="py-8 text-center text-xs text-muted-foreground">
                        Hozircha tarix mavjud emas
                      </div>
                    ) : (
                      conversations.map((c) => (
                        <div
                          key={c.id}
                          onClick={() => handleSelectConversation(c)}
                          className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 ${
                            activeChat?.id === c.id
                              ? "bg-primary/15 border-primary/40 text-foreground font-bold"
                              : "bg-secondary/30 border-border/40 text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <p className="truncate text-foreground font-semibold text-[11px]">{c.title}</p>
                            <p className="text-[9px] text-muted-foreground/80 truncate">
                              {c.messages[c.messages.length - 1]?.content || "Xabar yo'q"}
                            </p>
                          </div>
                          <button
                            onClick={(e) => handleDeleteConversation(e, c)}
                            className="p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors shrink-0"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 scrollbar-thin">
              {!activeChat?.messages || activeChat.messages.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground space-y-2">
                  <Sparkles className="h-6 w-6 text-primary mx-auto animate-pulse" />
                  <p className="font-semibold text-foreground">Assalomu alaykum!</p>
                  <p className="text-[11px] max-w-[240px] mx-auto">
                    PC Builder UZ AI yordamchisiga xush kelibsiz. Kompyuter yig'ish yoki ehtiyot qismlar so'rang.
                  </p>
                </div>
              ) : (
                activeChat.messages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
                  >
                    <div className={`shrink-0 h-7 w-7 rounded-lg flex items-center justify-center text-xs ${
                      msg.role === "user" ? "bg-secondary text-secondary-foreground" : "bg-primary/20 text-primary"
                    }`}>
                      {msg.role === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    </div>
                    <div className={`px-3.5 py-2 rounded-xl max-w-[82%] text-xs ${
                      msg.role === "user" 
                        ? "bg-primary text-primary-foreground rounded-tr-none font-medium" 
                        : "bg-secondary/70 text-secondary-foreground rounded-tl-none whitespace-pre-wrap leading-relaxed border border-border/40"
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              
              {isLoading && (
                <div className="flex gap-2.5">
                  <div className="shrink-0 h-7 w-7 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="px-3.5 py-2.5 rounded-xl rounded-tl-none bg-secondary/70 text-secondary-foreground flex items-center gap-1">
                    <motion.div 
                      className="h-1.5 w-1.5 rounded-full bg-primary"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div 
                      className="h-1.5 w-1.5 rounded-full bg-primary"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div 
                      className="h-1.5 w-1.5 rounded-full bg-primary"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-2.5 border-t border-border/50 bg-card">
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                className="flex items-center gap-2 bg-secondary/50 rounded-xl p-1 focus-within:ring-1 focus-within:ring-primary/50 transition-all border border-border/40 hover:border-border/80"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("chat.placeholder")}
                  className="flex-1 bg-transparent px-2.5 py-1.5 outline-none text-xs text-foreground placeholder:text-muted-foreground font-medium"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="p-1.5 h-8 w-8 flex items-center justify-center bg-primary text-primary-foreground rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors hover:bg-primary/90"
                >
                  {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5 ml-0.5" />}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
