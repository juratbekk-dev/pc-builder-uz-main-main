import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Send,
  Paperclip,
  MoreVertical,
  Lock,
  ShieldAlert,
  Check,
  CheckCheck,
  User,
  Image as ImageIcon,
  ArrowLeft,
  ExternalLink,
  AlertCircle,
  Clock
} from "lucide-react";
import {
  Conversation,
  Message,
  getConversations,
  sendMessage,
  markAsRead,
  blockConversation,
  reportSpam,
  getUsedProductById
} from "@/data/usedProducts";
import { formatPrice } from "@/data/products";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatDrawer() {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  
  const [open, setOpen] = useState(false);
  const [convoId, setConvoId] = useState<string | null>(null);
  const [convo, setConvo] = useState<Conversation | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [inputText, setInputText] = useState("");
  const [view, setView] = useState<"list" | "chat">("list");
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load conversations and set up event listeners
  useEffect(() => {
    if (!user) {
      setConversations([]);
      setOpen(false);
      return;
    }

    const loadConversations = () => {
      const list = getConversations(user.id);
      setConversations(list);
      
      if (convoId) {
        const active = list.find((c) => c.id === convoId);
        if (active) {
          setConvo(active);
        }
      }
    };

    loadConversations();

    // Listen to custom open chat event
    const handleOpenChat = (e: CustomEvent<{ convoId: string; productId?: string }>) => {
      setOpen(true);
      setConvoId(e.detail.convoId);
      setView("chat");
      
      // Mark as read immediately when opening
      markAsRead(e.detail.convoId, user.id);
      loadConversations();
    };

    const handleOpenChatsList = () => {
      setOpen(true);
      setView("list");
    };

    // Listen to chat updates
    const handleChatUpdate = (e: CustomEvent<{ convoId: string }>) => {
      loadConversations();
    };

    window.addEventListener("pc_builder_open_chat" as any, handleOpenChat);
    window.addEventListener("pc_builder_open_chats_list" as any, handleOpenChatsList);
    window.addEventListener("pc_builder_chat_update" as any, handleChatUpdate);

    return () => {
      window.removeEventListener("pc_builder_open_chat" as any, handleOpenChat);
      window.removeEventListener("pc_builder_open_chats_list" as any, handleOpenChatsList);
      window.removeEventListener("pc_builder_chat_update" as any, handleChatUpdate);
    };
  }, [user, convoId]);

  // Scroll to bottom when messages change or drawer opens
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [convo?.messages, open, view]);

  // Make sure to mark as read when user stays on active chat and new message arrives
  useEffect(() => {
    if (convoId && user && open && view === "chat") {
      markAsRead(convoId, user.id);
    }
  }, [convo?.messages?.length, convoId, user, open, view]);

  if (!user) return null;

  const handleSend = () => {
    if (!convoId || !inputText.trim()) return;
    const text = inputText.trim();
    setInputText("");
    
    const updated = sendMessage(convoId, user.id, text);
    if (updated) {
      setConvo(updated);
    }
  };

  const handleSendMockImage = () => {
    if (!convoId) return;
    
    // Choose a random cool PC hardware image from listing files
    const mockImages = [
      "/amd-ryzen-5-7600x.png",
      "/geforce-rtx-4070-super-og-1200x630.jpg",
      "/kingston-fury-beast-rgb-ddr5-5200-2x16gb.jpg",
    ];
    const randomImg = mockImages[Math.floor(Math.random() * mockImages.length)];
    
    const descText = language === "uz" ? "Rasm yuborildi 📷" : language === "ru" ? "Изображение отправлено 📷" : "Sent an image 📷";
    const updated = sendMessage(convoId, user.id, descText, randomImg);
    if (updated) {
      setConvo(updated);
      toast.success(language === "uz" ? "Mock rasm yuborildi!" : "Mock image sent!");
    }
  };

  const handleBlock = () => {
    if (!convo) return;
    const newState = !convo.blocked;
    blockConversation(convo.id, newState);
    
    const msg = newState 
      ? (language === "uz" ? "Foydalanuvchi bloklandi" : "User blocked")
      : (language === "uz" ? "Foydalanuvchi blokdan chiqarildi" : "User unblocked");
    
    toast.info(msg);
  };

  const handleReport = () => {
    if (!convo) return;
    reportSpam(convo.id);
    toast.error(language === "uz" ? "Suhbat spam sifatida hisobot qilindi va bloklandi" : "Chat reported as spam and blocked");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  // Determine other participant's details
  const getOtherParticipantName = (c: Conversation) => {
    return c.buyerId === user.id ? c.sellerName : c.buyerName;
  };

  const isOnline = (c: Conversation) => {
    // Show system mock users as online for dynamic feel
    return c.sellerId.startsWith("system-mock-user") || c.buyerId.startsWith("system-mock-user");
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="p-0 flex flex-col h-full bg-card border-l border-border max-w-md w-full sm:max-w-md overflow-hidden z-[100] shadow-2xl">
        <AnimatePresence mode="wait">
          {view === "list" ? (
            /* CONVERSATION LIST VIEW */
            <motion.div
              key="list"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              className="flex flex-col h-full overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 border-b border-border bg-secondary/30 flex items-center justify-between shrink-0">
                <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  {language === "uz" ? "Suhbatlar" : language === "ru" ? "Сообщения" : "Chats"}
                </h2>
                <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full border border-border/80 font-medium">
                  {conversations.length} {language === "uz" ? "ta" : "chats"}
                </span>
              </div>

              {/* Chat List */}
              <div className="flex-1 overflow-y-auto divide-y divide-border/40 p-2 space-y-1">
                {conversations.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6 text-muted-foreground">
                    <div className="h-12 w-12 rounded-full bg-secondary flex items-center justify-center mb-3 text-muted-foreground/50 border border-border/60">
                      <Clock className="h-6 w-6" />
                    </div>
                    <p className="text-sm font-semibold">{language === "uz" ? "Suhbatlar topilmadi" : "No chats yet"}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1 max-w-[200px]">
                      {language === "uz" 
                        ? "E'lonlar orqali sotuvchilar bilan suhbatni boshlang." 
                        : "Start a conversation with sellers from listings."}
                    </p>
                  </div>
                ) : (
                  conversations.map((c) => {
                    const lastMsg = c.messages[c.messages.length - 1];
                    const otherName = getOtherParticipantName(c);
                    const unreadCount = c.messages.filter(m => m.senderId !== user.id && !m.read).length;
                    
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          setConvoId(c.id);
                          setView("chat");
                        }}
                        className={`w-full flex gap-3 p-3 rounded-xl transition-all duration-200 text-left hover:bg-secondary/40 items-center relative ${
                          convoId === c.id ? "bg-secondary/60" : ""
                        }`}
                      >
                        {/* Avatar */}
                        <div className="relative shrink-0">
                          <div className="h-11 w-11 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          {isOnline(c) && (
                            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-card" />
                          )}
                        </div>

                        {/* Content snippet */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center gap-1">
                            <span className="font-bold text-sm text-foreground truncate">{otherName}</span>
                            <span className="text-[10px] text-muted-foreground font-medium">{lastMsg?.timestamp}</span>
                          </div>
                          <span className="text-xs font-semibold text-primary/80 truncate block mt-0.5 max-w-[200px]">{c.productTitle}</span>
                          <p className="text-xs text-muted-foreground truncate block mt-0.5">
                            {lastMsg ? (
                              <span>
                                {lastMsg.senderId === user.id ? "Siz: " : ""}
                                {lastMsg.text}
                              </span>
                            ) : (
                              <span className="italic">No messages</span>
                            )}
                          </p>
                        </div>

                        {/* Badges / Status */}
                        <div className="flex flex-col items-end gap-1.5 shrink-0">
                          {c.blocked && (
                            <span className="text-muted-foreground"><Lock className="h-3.5 w-3.5" /></span>
                          )}
                          {unreadCount > 0 && (
                            <span className="h-5 min-w-[20px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-black flex items-center justify-center shadow-lg shadow-primary/20">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          ) : (
            /* CONVERSATION ACTIVE CHAT VIEW */
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              className="flex flex-col h-full overflow-hidden"
            >
              {/* Active Chat Header */}
              {convo && (
                <div className="p-3 border-b border-border bg-secondary/30 flex items-center gap-3 shrink-0">
                  {/* Back Button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setView("list")}
                    className="h-9 w-9 text-muted-foreground hover:text-foreground rounded-lg"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>

                  {/* Avatar and name */}
                  <div className="flex-1 min-w-0 flex items-center gap-2.5">
                    <div className="relative shrink-0">
                      <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      {isOnline(convo) && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-card" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-foreground truncate">{getOtherParticipantName(convo)}</h3>
                      <span className="text-[10px] text-muted-foreground block font-medium">
                        {isOnline(convo) ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                            {t("chat.online")}
                          </span>
                        ) : (
                          "offline"
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Actions Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 text-muted-foreground hover:text-foreground rounded-lg"
                      >
                        <MoreVertical className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-card border-border">
                      <DropdownMenuItem onClick={handleBlock} className="text-foreground cursor-pointer flex gap-2">
                        <Lock className="h-4 w-4 text-muted-foreground" />
                        {convo.blocked 
                          ? (language === "uz" ? "Blokdan chiqarish" : "Unblock user")
                          : (language === "uz" ? "Foydalanuvchini bloklash" : "Block user")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleReport} className="text-destructive focus:text-destructive cursor-pointer flex gap-2">
                        <ShieldAlert className="h-4 w-4" />
                        {language === "uz" ? "Spam deb belgilash" : "Report spam / abuse"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}

              {/* Product Preview Bar */}
              {convo && (
                <div className="p-2.5 bg-secondary/50 border-b border-border/60 flex items-center justify-between gap-3 shrink-0 text-xs">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="h-9 w-12 rounded bg-muted overflow-hidden shrink-0 border border-border/80">
                      <img src={convo.productImage} alt={convo.productTitle} className="h-full w-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-foreground truncate">{convo.productTitle}</p>
                      <p className="font-semibold text-primary text-[10px] mt-0.5">{formatPrice(convo.productPrice, t)}</p>
                    </div>
                  </div>
                  <Link
                    to={`/used-pcs/${convo.productId}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-primary/10 hover:bg-primary/20 text-primary transition-all font-semibold shrink-0"
                  >
                    {language === "uz" ? "Ko'rish" : "View"} <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              )}

              {/* Chat Message Window Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-secondary/10 relative">
                {convo?.reported && (
                  <div className="flex gap-2 items-center justify-center p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs max-w-sm mx-auto mb-2 shadow-lg">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{language === "uz" ? "Ushbu suhbat spam sifatida hisobot qilingan." : "This chat is reported as spam."}</span>
                  </div>
                )}

                {convo?.messages.map((m) => {
                  const isMe = m.senderId === user.id;
                  const isSys = m.senderId === "system";

                  if (isSys) {
                    return (
                      <div key={m.id} className="flex justify-center my-2">
                        <span className="text-[10px] font-semibold text-muted-foreground bg-secondary/80 border border-border/50 px-2.5 py-1 rounded-full shadow-sm">
                          {m.text}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={m.id}
                      className={`flex ${isMe ? "justify-end" : "justify-start"} items-end gap-1.5`}
                    >
                      {/* Message Bubble Container */}
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 shadow-md border ${
                          isMe
                            ? "bg-gradient-to-br from-primary/95 to-accent/90 text-primary-foreground border-primary/20 rounded-br-none"
                            : "bg-card text-foreground border-border/60 rounded-bl-none"
                        }`}
                      >
                        {/* If message has image */}
                        {m.image && (
                          <div className="rounded-lg overflow-hidden mb-2 border border-black/10 max-w-full">
                            <img src={m.image} alt="Sent file" className="w-full object-cover max-h-[160px]" />
                          </div>
                        )}
                        
                        {/* Text */}
                        <p className="text-xs leading-relaxed break-words font-medium whitespace-pre-wrap">{m.text}</p>
                        
                        {/* Timestamp & status row */}
                        <div className="flex items-center justify-end gap-1 mt-1 text-[9px] opacity-75 select-none font-semibold">
                          <span>{m.timestamp}</span>
                          {isMe && (
                            <span>
                              {m.read ? (
                                <CheckCheck className="h-3 w-3 text-cyan-300" />
                              ) : (
                                <Check className="h-3 w-3 text-white/70" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input Controls */}
              <div className="p-3 border-t border-border bg-card shrink-0">
                {convo?.blocked ? (
                  <div className="flex items-center justify-center p-3.5 bg-secondary/80 rounded-xl text-xs text-muted-foreground font-semibold gap-1.5 border border-border">
                    <Lock className="h-4 w-4" />
                    {language === "uz" ? "Suhbat bloklangan" : "Chat is blocked"}
                  </div>
                ) : (
                  <div className="flex gap-2 items-center">
                    {/* Attachment Mock Button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleSendMockImage}
                      className="h-10 w-10 text-muted-foreground hover:text-foreground hover:bg-secondary/60 rounded-xl shrink-0"
                      title={language === "uz" ? "Mock rasm yuborish" : "Send mock image"}
                    >
                      <Paperclip className="h-5 w-5" />
                    </Button>

                    {/* Text Input */}
                    <Input
                      placeholder={language === "uz" ? "Xabar yozing..." : "Type a message..."}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={handleKeyPress}
                      className="flex-1 bg-secondary/60 border-border rounded-xl h-10 px-4 text-xs font-medium focus:bg-secondary/40"
                    />

                    {/* Send Button */}
                    <Button
                      size="icon"
                      onClick={handleSend}
                      disabled={!inputText.trim()}
                      className="h-10 w-10 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shrink-0 transition-all shadow-lg shadow-primary/10"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </SheetContent>
    </Sheet>
  );
}
