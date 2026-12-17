import { useState, useRef, useEffect } from "react";
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  Plus, 
  History, 
  Trash2, 
  Edit3, 
  Search, 
  X, 
  Sparkles,
  Check,
  Clock,
  ArrowLeft,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { sendMessageToAI } from "@/lib/gemini";
import { 
  AIChatConversation, 
  AIChatMessage, 
  getUserConversations, 
  saveConversation, 
  deleteConversation, 
  renameConversation, 
  createNewConversation,
  generateTitleFromMessage 
} from "@/data/aiChatStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Link } from "react-router-dom";

export default function AiPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id || user?.uid;

  const [conversations, setConversations] = useState<AIChatConversation[]>([]);
  const [activeChat, setActiveChat] = useState<AIChatConversation | null>(null);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // History panel slide-out state
  const [historyOpen, setHistoryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Title inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitleInput, setEditTitleInput] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load user conversations on mount & when user changes
  useEffect(() => {
    const loaded = getUserConversations(userId);
    setConversations(loaded);

    if (loaded.length > 0) {
      setActiveChat(loaded[0]);
    } else {
      const newChat = createNewConversation(userId, language === "uz" ? "Yangi suhbat" : language === "ru" ? "Новый чат" : "New Chat");
      setActiveChat(newChat);
    }
  }, [userId]);

  // Listen for history update events
  useEffect(() => {
    const handleUpdate = () => {
      const updatedList = getUserConversations(userId);
      setConversations(updatedList);
    };
    window.addEventListener("pc_builder_ai_history_updated", handleUpdate);
    return () => window.removeEventListener("pc_builder_ai_history_updated", handleUpdate);
  }, [userId]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, isLoading]);

  const handleStartNewChat = () => {
    const title = language === "uz" ? "Yangi suhbat" : language === "ru" ? "Новый чат" : "New Chat";
    const newChat = createNewConversation(userId, title);
    setActiveChat(newChat);
    setHistoryOpen(false);
  };

  const handleSelectConversation = (chat: AIChatConversation) => {
    setActiveChat(chat);
    setHistoryOpen(false);
  };

  const handleDeleteConversation = (e: React.MouseEvent, chat: AIChatConversation) => {
    e.stopPropagation();
    if (confirm(language === "uz" ? "Ushbu suhbatni o'chirmoqchimisiz?" : "Delete this conversation?")) {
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
      toast.success(language === "uz" ? "Suhbat o'chirildi" : "Conversation deleted");
    }
  };

  const handleStartEditingTitle = (e: React.MouseEvent, chat: AIChatConversation) => {
    e.stopPropagation();
    setEditingId(chat.id);
    setEditTitleInput(chat.title);
  };

  const handleSaveTitle = (chatId: string) => {
    if (editTitleInput.trim()) {
      renameConversation(userId, chatId, editTitleInput.trim());
      if (activeChat && activeChat.id === chatId) {
        setActiveChat({ ...activeChat, title: editTitleInput.trim() });
      }
      toast.success(language === "uz" ? "Nomi o'zgartirildi" : "Title updated");
    }
    setEditingId(null);
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput("");

    // Initialize current chat if null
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

    // If first message in chat, set dynamic title
    let newTitle = current.title;
    if (current.messages.length === 0 || current.title === "Yangi suhbat" || current.title === "New Chat" || current.title === "Новый чат") {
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
      // Send conversation history to Gemini for context memory
      const previousHistory = current.messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const aiResponse = await sendMessageToAI(userText, previousHistory, language);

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
      toast.error(t("chat.error") || "Error receiving response");
    } finally {
      setIsLoading(false);
    }
  };

  // Filter conversations by search query
  const filteredConversations = conversations.filter((c) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchTitle = c.title.toLowerCase().includes(q);
    const matchMsg = c.messages.some((m) => m.content.toLowerCase().includes(q));
    return matchTitle || matchMsg;
  });

  const quickPrompts = [
    { label: "🎮 800$ ga o'yin kompyuteri", text: "Menga 800$ byudjetga mos kuchli o'yin kompyuteri tavsiya eting." },
    { label: "💻 Dasturlash uchun noutbuk", text: "Dasturlash va kod yozish uchun eng yaxshi noutbuklar qaysilar?" },
    { label: "⚡ RTX 4060 vs RX 7600", text: "RTX 4060 va RX 7600 videokartalari taqqoslashi va FPS farqi." },
    { label: "🛠️ Ishlatilgan PC maslahati", text: "Ikkinchi qo'l ishlatilgan kompyuter sotib olayotganda nimaga e'tibor berish kerak?" },
  ];

  return (
    <div className="container py-6 max-w-6xl min-h-[calc(100vh-5rem)] flex flex-col">
      {/* Top Header Card */}
      <div className="rounded-2xl border border-border/80 bg-card/90 glass-strong p-4 mb-4 shadow-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link 
            to="/" 
            className="p-2 rounded-xl bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20 shrink-0">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-foreground">
                {activeChat ? activeChat.title : t("chat.title")}
              </h1>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {language === "uz" ? "AI Yordamchi • PC Builder UZ" : language === "ru" ? "ИИ Помощник • PC Builder UZ" : "AI Assistant • PC Builder UZ"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Smart Goal Recommendations Link */}
          <Link
            to="/recommendations"
            className="hidden sm:flex items-center gap-1.5 bg-primary/10 border border-primary/30 hover:bg-primary/20 text-primary font-bold text-xs rounded-xl py-2 px-3 transition-all shadow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{language === "uz" ? "Aqlli Tavsiyalar" : language === "ru" ? "Умный подбор" : "Smart Flow"}</span>
          </Link>

          {/* History Toggle Button */}
          <Button
            onClick={() => setHistoryOpen(!historyOpen)}
            variant="outline"
            className="flex items-center gap-2 bg-secondary/50 border-border/80 hover:border-primary/40 text-foreground font-semibold text-xs rounded-xl py-2 px-3.5 transition-all shadow-md"
          >
            <History className="h-4 w-4 text-primary" />
            <span>📜 Istoriya</span>
            {conversations.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-primary/20 text-primary">
                {conversations.length}
              </span>
            )}
          </Button>

          {/* New Chat Button */}
          <Button
            onClick={handleStartNewChat}
            className="flex items-center gap-1.5 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-bold text-xs rounded-xl py-2 px-3.5 shadow-lg shadow-primary/20 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>{language === "uz" ? "Yangi suhbat" : language === "ru" ? "Новый чат" : "New Chat"}</span>
          </Button>
        </div>
      </div>

      {/* Main Workspace Area (Relative layout for drawer overlay) */}
      <div className="relative flex-1 rounded-2xl border border-border/70 bg-card/80 glass-strong overflow-hidden flex flex-col shadow-2xl min-h-[550px]">
        
        {/* Slide-out History Overlay Drawer */}
        <AnimatePresence>
          {historyOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setHistoryOpen(false)}
                className="absolute inset-0 bg-background/60 backdrop-blur-sm z-30"
              />

              {/* Slide-out Panel */}
              <motion.div
                initial={{ x: "-100%", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "-100%", opacity: 0 }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="absolute left-0 top-0 bottom-0 w-full sm:w-[360px] bg-card/95 border-r border-border/80 z-40 flex flex-col shadow-2xl glass-strong"
              >
                {/* History Header */}
                <div className="p-4 border-b border-border/50 flex items-center justify-between bg-secondary/30">
                  <div className="flex items-center gap-2">
                    <History className="h-5 w-5 text-primary" />
                    <h2 className="text-sm font-bold text-foreground">
                      {language === "uz" ? "📜 Suhbatlar tarixi" : language === "ru" ? "📜 История чатов" : "📜 Chat History"}
                    </h2>
                  </div>
                  <button
                    onClick={() => setHistoryOpen(false)}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Search Bar */}
                <div className="p-3 border-b border-border/30">
                  <div className="relative flex items-center bg-secondary/60 rounded-xl px-3 py-2 border border-border/40 focus-within:border-primary/40 transition-colors">
                    <Search className="h-4 w-4 text-muted-foreground mr-2 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={language === "uz" ? "Suhbatlarni qidirish..." : "Search chats..."}
                      className="bg-transparent text-xs text-foreground placeholder:text-muted-foreground outline-none w-full font-medium"
                    />
                    {searchQuery && (
                      <button onClick={() => setSearchQuery("")} className="text-muted-foreground hover:text-foreground">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* List of Conversations */}
                <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin">
                  {filteredConversations.length === 0 ? (
                    <div className="py-12 text-center text-muted-foreground">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50 text-primary" />
                      <p className="text-xs font-semibold">
                        {searchQuery 
                          ? (language === "uz" ? "Natija topilmadi" : "No chats found")
                          : (language === "uz" ? "Hozircha tarix yo'q" : "No chat history yet")}
                      </p>
                    </div>
                  ) : (
                    filteredConversations.map((chat) => {
                      const isActive = activeChat?.id === chat.id;
                      const lastMsg = chat.messages[chat.messages.length - 1];
                      const formattedDate = new Date(chat.updatedAt).toLocaleDateString(
                        language === "ru" ? "ru-RU" : "uz-UZ",
                        { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
                      );

                      return (
                        <div
                          key={chat.id}
                          onClick={() => handleSelectConversation(chat)}
                          className={`p-3 rounded-xl border transition-all duration-200 cursor-pointer relative group ${
                            isActive
                              ? "bg-primary/15 border-primary/40 text-foreground shadow-md shadow-primary/10"
                              : "bg-secondary/20 border-border/40 hover:bg-secondary/60 hover:border-border text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            {editingId === chat.id ? (
                              <div className="flex items-center gap-1.5 flex-1" onClick={(e) => e.stopPropagation()}>
                                <Input
                                  value={editTitleInput}
                                  onChange={(e) => setEditTitleInput(e.target.value)}
                                  className="h-7 text-xs bg-background border-primary"
                                  autoFocus
                                  onKeyDown={(e) => e.key === "Enter" && handleSaveTitle(chat.id)}
                                />
                                <button
                                  onClick={() => handleSaveTitle(chat.id)}
                                  className="p-1 rounded bg-primary text-primary-foreground hover:bg-primary/90"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <h3 className="text-xs font-bold text-foreground truncate flex-1">
                                {chat.title}
                              </h3>
                            )}

                            {/* Actions on hover */}
                            {editingId !== chat.id && (
                              <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={(e) => handleStartEditingTitle(e, chat)}
                                  className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                  title="Rename"
                                >
                                  <Edit3 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  onClick={(e) => handleDeleteConversation(e, chat)}
                                  className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Last message preview & timestamp */}
                          <div className="mt-1.5 flex items-center justify-between text-[10px] text-muted-foreground/80">
                            <span className="truncate pr-2 max-w-[200px]">
                              {lastMsg ? lastMsg.content : (language === "uz" ? "Xabar yo'q" : "No messages")}
                            </span>
                            <span className="shrink-0 text-[9px] font-semibold">{formattedDate}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Drawer Footer */}
                <div className="p-3 border-t border-border/40 bg-secondary/20">
                  <Button
                    onClick={handleStartNewChat}
                    className="w-full flex items-center justify-center gap-2 bg-primary/20 hover:bg-primary text-primary hover:text-primary-foreground font-bold text-xs py-2 rounded-xl border border-primary/30 transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{language === "uz" ? "+ Yangi suhbat boshlash" : "+ Start New Chat"}</span>
                  </Button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Chat Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 scrollbar-thin">
          {!activeChat?.messages || activeChat.messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-12 text-center max-w-md mx-auto space-y-5">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/30 flex items-center justify-center shadow-2xl shadow-primary/20">
                <Sparkles className="h-8 w-8 text-primary animate-pulse" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  {language === "uz" ? "PC Builder UZ AI bilan suhbat" : "Chat with PC Builder UZ AI"}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  {language === "uz" 
                    ? "Kompyuter yig'ish, videokartalar taqqoslash, o'yin talablari va narxlar haqida istalgan savolingizni bering."
                    : "Ask anything about PC building, GPU comparisons, game system requirements, and pricing."}
                </p>
              </div>

              {/* Quick suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full pt-2">
                {quickPrompts.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInput(q.text);
                    }}
                    className="p-3 rounded-xl border border-border/60 bg-secondary/30 hover:bg-secondary/70 hover:border-primary/40 text-left text-xs font-medium text-foreground transition-all duration-200 flex items-center justify-between group"
                  >
                    <span>{q.label}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeChat.messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div
                  className={`shrink-0 h-9 w-9 rounded-xl flex items-center justify-center border shadow-md ${
                    msg.role === "user"
                      ? "bg-secondary border-border text-foreground"
                      : "bg-gradient-to-br from-primary to-accent border-primary/40 text-primary-foreground"
                  }`}
                >
                  {msg.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                {/* Message Box */}
                <div
                  className={`px-4 py-3 rounded-2xl max-w-[85%] sm:max-w-[75%] text-sm shadow-md ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-none font-medium"
                      : "bg-secondary/70 border border-border/50 text-foreground rounded-tl-none whitespace-pre-wrap leading-relaxed"
                  }`}
                >
                  {msg.content}
                </div>
              </motion.div>
            ))
          )}

          {/* Typing Indicator */}
          {isLoading && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
              <div className="shrink-0 h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground flex items-center justify-center border border-primary/40 shadow-md">
                <Bot className="h-4 w-4" />
              </div>
              <div className="px-4 py-3.5 rounded-2xl rounded-tl-none bg-secondary/70 border border-border/50 text-foreground flex items-center gap-1.5">
                <motion.div
                  className="h-2 w-2 rounded-full bg-primary"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                />
                <motion.div
                  className="h-2 w-2 rounded-full bg-primary"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                />
                <motion.div
                  className="h-2 w-2 rounded-full bg-primary"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                />
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 border-t border-border/50 bg-card/90">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 bg-secondary/60 rounded-xl p-1.5 focus-within:ring-2 focus-within:ring-primary/40 transition-all border border-border/60 hover:border-border/90"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chat.placeholder") || "Kompyuter yig'ish haqida so'rang..."}
              className="flex-1 bg-transparent px-3 py-2 outline-none text-sm text-foreground placeholder:text-muted-foreground font-medium"
              disabled={isLoading}
            />
            <Button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="h-10 px-4 bg-gradient-to-r from-primary to-accent hover:opacity-90 text-primary-foreground font-bold rounded-lg disabled:opacity-50 transition-all shadow-md shrink-0"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
          <div className="text-center mt-2">
            <span className="text-[10px] text-muted-foreground font-medium">
              {t("chat.disclaimer") || "AI tavsiyalari do'konimizdagi mavjud komponentlar asosida beriladi."}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
