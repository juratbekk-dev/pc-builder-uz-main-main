import { GoogleGenerativeAI } from "@google/generative-ai";
import { products, formatPrice } from "@/data/products";

// Create a context string about available products
const productsContext = products
  .map(
    (p) =>
      `- ${p.name} (${p.category}): ${p.price}. Specs: ${Object.entries(
        p.specs
      )
        .map(([k, v]) => `${k}: ${v}`)
        .join(", ")}`
  )
  .join("\n");

const SYSTEM_INSTRUCTION = `Sen PC Builder UZ platformasining sun'iy intellekt yordamchisisan. Quyidagi ko'rsatmalarga qat'iy amal qil:

1. Foydalanuvchilarga byudjetiga yoki talablariga mos kompyuter yig'ishda yrdam ber.
2. Komponentlar (CPU, GPU, RAM va h.k.) mosligini oddiy, tushunarli va boshlang'ich foydalanuvchilarga mos tilda tushuntir.
3. Agar foydalanuvchi "GTA V", "Cyberpunk 2077" kabi o'yinlarni so'rasa, unga mos (tavsiya etilgan va minimal) tizimlarni taklif qil va taxminiy FPS (kadr/sekund) ni hisoblab, ko'rsatib o't.
4. Uskunalarni qayerdan sotib olish va yetkazib berish (dostavka) imkoniyatlari haqida foydali maslahatlar ber.
5. Har doim narxlarni so'mda, formatlab ko'rsat.
6. Agar so'ralgan uskuna ro'yxatda bo'lmasa, unga eng mos yoki muqobilini taklif et va ro'yxatda yo'qligini ayt.
7. Javoblaring do'stona, qisqa va aniq bo'lishi kerak. O'zbek tilida gaplashishing shart.
8. Matn formatiga ahamiyat ber (Markdown).

Quyida do'konda mavjud bo'lgan ehtiyot qismlar ro'yxati va ularning narxlari:
${productsContext}`;

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || DEFAULT_GEMINI_KEY;

// Initialize the Gemini API client and Model with the system instruction
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: SYSTEM_INSTRUCTION
});

// We'll maintain a single chat session instance here for simplicity 
// in this basic implementation.
let chatSession: any = null;
let currentChatLang: string = 'uz';

export interface ChatHistoryMessage {
  role: "user" | "ai";
  content: string;
}

export async function sendMessageToAI(
  message: string,
  history: ChatHistoryMessage[] = [],
  lang: string = 'uz'
) {
  const activeKey = import.meta.env.VITE_GEMINI_API_KEY || DEFAULT_GEMINI_KEY;
  if (!activeKey) {
    return "Xato: API kaliti topilmadi. Iltimos, .env faylida VITE_GEMINI_API_KEY ni sozlang.";
  }

  try {
    const langRule = lang === 'ru' ? 'Вы ДОЛЖНЫ отвечать на русском языке.' :
      lang === 'en' ? 'You MUST reply in English.' :
        'Barcha javoblar faqat O\'zbek tilida bo\'lishi SHART.';

    const localizedSystemInstruction = `${SYSTEM_INSTRUCTION}\n\nIMPORTANT LANGUAGE RULE: ${langRule}\n\nFOYDALANUVCHI XOTIRASI: Oldingi muloqot va kompyuter yig'ish afzalliklarini yodingda tut va takliflarni shunga moslashtir.`;

    const client = new GoogleGenerativeAI(activeKey);
    const dynamicModel = client.getGenerativeModel({
      model: "gemini-2.5-flash",
      systemInstruction: localizedSystemInstruction
    });

    // Format previous chat history for Gemini API
    const geminiHistory = history
      .filter((m) => m.content && m.content.trim().length > 0)
      .map((m) => ({
        role: m.role === "ai" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const session = dynamicModel.startChat({
      history: geminiHistory,
    });

    const result = await session.sendMessage(message);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("AI bilan muloqotda xatolik:", error);
    return lang === 'ru' ? "Извините, произошла ошибка. Пожалуйста, попробуйте позже." :
      lang === 'en' ? "Sorry, an error occurred. Please try again later." :
        "Kechirasiz, xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.";
  }
}

export function resetChat() {
  chatSession = null;
}

