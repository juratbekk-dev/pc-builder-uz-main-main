export interface AIChatMessage {
  id: string;
  role: "user" | "ai";
  content: string;
  timestamp: string;
}

export interface AIChatConversation {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AIChatMessage[];
}

function getStorageKey(userId?: string): string {
  return `pc_builder_ai_chats_${userId || "guest"}`;
}

export function getUserConversations(userId?: string): AIChatConversation[] {
  try {
    const key = getStorageKey(userId);
    const data = localStorage.getItem(key);
    if (data) {
      const list: AIChatConversation[] = JSON.parse(data);
      return list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
  } catch (e) {
    console.error("Failed to load AI conversations:", e);
  }
  return [];
}

export function saveConversation(userId: string | undefined, conversation: AIChatConversation): void {
  try {
    const key = getStorageKey(userId);
    const conversations = getUserConversations(userId);
    const index = conversations.findIndex((c) => c.id === conversation.id);
    
    if (index >= 0) {
      conversations[index] = conversation;
    } else {
      conversations.unshift(conversation);
    }
    
    localStorage.setItem(key, JSON.stringify(conversations));
    window.dispatchEvent(new CustomEvent("pc_builder_ai_history_updated"));
  } catch (e) {
    console.error("Failed to save AI conversation:", e);
  }
}

export function deleteConversation(userId: string | undefined, conversationId: string): void {
  try {
    const key = getStorageKey(userId);
    const conversations = getUserConversations(userId).filter((c) => c.id !== conversationId);
    localStorage.setItem(key, JSON.stringify(conversations));
    window.dispatchEvent(new CustomEvent("pc_builder_ai_history_updated"));
  } catch (e) {
    console.error("Failed to delete AI conversation:", e);
  }
}

export function renameConversation(userId: string | undefined, conversationId: string, newTitle: string): void {
  try {
    const key = getStorageKey(userId);
    const conversations = getUserConversations(userId);
    const target = conversations.find((c) => c.id === conversationId);
    if (target) {
      target.title = newTitle;
      target.updatedAt = new Date().toISOString();
      localStorage.setItem(key, JSON.stringify(conversations));
      window.dispatchEvent(new CustomEvent("pc_builder_ai_history_updated"));
    }
  } catch (e) {
    console.error("Failed to rename AI conversation:", e);
  }
}

export function generateTitleFromMessage(message: string): string {
  const clean = message.trim().replace(/\s+/g, " ");
  if (clean.length <= 30) return clean;
  return clean.substring(0, 30) + "...";
}

export function createNewConversation(userId?: string, initialTitle?: string): AIChatConversation {
  const now = new Date().toISOString();
  return {
    id: `ai-chat-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    userId: userId || "guest",
    title: initialTitle || "Yangi suhbat",
    createdAt: now,
    updatedAt: now,
    messages: []
  };
}
