import express from "express";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));

interface AskDadPayload {
  question?: string;
  missionId?: number;
  missionTitle?: string;
  currentStep?: string;
  problemContext?: string;
  studentState?: string;
  chatHistory?: Array<{ role: "student" | "dad"; text: string }>;
}

interface PracticeQuestionPayload {
  topicHint?: string;
}

function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== "MY_GEMINI_API_KEY" && key.length > 10);
}

function getGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function buildDemoDadReply(payload: AskDadPayload): {
  reply: string;
  suggestedFollowUps: string[];
} {
  const q = (payload.question || "").toLowerCase();
  const mId = payload.missionId || 1;

  if (mId === 1) {
    if (q.includes("ẩn") || q.includes("x") || q.includes("y") || q.includes("đặt")) {
      return {
        reply:
          "Con nhìn kỹ hai hóa đơn nhé: chúng ta đã biết số kilôgam thịt gà và rau củ ở mỗi hóa đơn, nhưng lại chưa biết giá tiền của 1 kg mỗi loại. Vậy con thử đặt x, y cho hai giá tiền chưa biết đó xem sao!",
        suggestedFollowUps: [
          "Lập phương trình từ Hóa đơn 1 thế nào ạ?",
          "Đơn vị tính của x và y là gì ạ?",
        ],
      };
    }
    if (q.includes("phương trình") || q.includes("hệ") || q.includes("hóa đơn")) {
      return {
        reply:
          "Ở Hóa đơn 1 có 2 kg thịt gà và 3 kg rau củ với tổng tiền 210 nghìn đồng. Nếu 1 kg gà giá x nghìn đồng thì 2 kg gà hết 2x nghìn đồng — con ghép phần rau củ vào tương tự nhé!",
        suggestedFollowUps: [
          "Kiểm tra giúp con Hóa đơn 2 với ạ",
          "Sau khi lập hệ mình giải thế nào ạ?",
        ],
      };
    }
    return {
      reply:
        "Bố đang xem lại hai hóa đơn đây! Con hãy bấm vào từng hóa đơn để nhặt đủ manh mối về số kilôgam gà, rau củ và tổng số tiền trước rồi mình cùng đặt ẩn x, y nhé.",
      suggestedFollowUps: [
        "Con nên chọn đại lượng nào làm ẩn x, y?",
        "Cách lập phương trình từ hóa đơn ạ?",
      ],
    };
  }

  if (mId === 2) {
    if (q.includes("thế") || q.includes("cộng") || q.includes("giải")) {
      return {
        reply:
          "Con chọn phương pháp thế hay cộng đại số đều được cả! Ví dụ với cộng đại số, con thử nhân phương trình thứ hai lên để hệ số của x giống với phương trình thứ nhất rồi trừ vế theo vế nhé.",
        suggestedFollowUps: [
          "Tìm được y rồi thì tìm x thế nào ạ?",
          "Làm sao kiểm tra lại nghiệm ạ?",
        ],
      };
    }
    return {
      reply:
        "Máy tính tiền đang rối tung lên rồi! Con kéo các thẻ dữ kiện về đúng hóa đơn (2 kg cá + 1 kg thịt lợn = 190.000đ; 1 kg cá + 2 kg thịt lợn = 230.000đ), rồi lắp thành 2 phương trình nhé.",
      suggestedFollowUps: [
        "Phương pháp cộng đại số làm bước đầu thế nào?",
        "Giá cá và thịt lợn có phải số nguyên nghìn đồng không?",
      ],
    };
  }

  if (mId === 3) {
    if (q.includes("sai") || q.includes("bước") || q.includes("lỗi")) {
      return {
        reply:
          "Con đọc thật chậm từ bước 1 đến bước 4 trong sổ của Bố nhé. Bước nhân phương trình và trừ vế để ra 3y = 270 thì ổn chưa? Vậy phép chia cuối cùng 270 : 3 có đúng bằng 80 không con?",
        suggestedFollowUps: [
          "Vậy kết quả đúng của 270 : 3 là bao nhiêu?",
          "Con kiểm tra lại nghiệm x sau khi sửa thế nào?",
        ],
      };
    }
    return {
      reply:
        "Trong quyển sổ này có đúng một bước tính bị sai khiến kết quả lệch hết. Con bấm trực tiếp vào dòng nào con nghi ngờ trên trang giấy để kiểm tra nhé!",
      suggestedFollowUps: [
        "Gợi ý giúp con xem lỗi nằm ở phép biến đổi hay phép tính ạ?",
        "Thử lại nghiệm vào hệ ban đầu thế nào?",
      ],
    };
  }

  if (mId === 4) {
    if (q.includes("ngân sách") || q.includes("tiền") || q.includes("kg") || q.includes("cách")) {
      return {
        reply:
          "Mình cần đúng 4 kg thực phẩm (x + y = 4) và chi tiêu không vượt quá 300.000 đồng (50x + 90y ≤ 300, hoặc nếu dùng hết đúng 300 nghìn thì 50x + 90y = 300). Con thử tăng giảm từng nửa cân để quan sát cân điện tử nhé!",
        suggestedFollowUps: [
          "Nếu dùng hết đúng 300.000đ thì mua mấy kg mỗi loại?",
          "Vì sao lại có điều kiện x ≥ 0 và y ≥ 0 ạ?",
        ],
      };
    }
    return {
      reply:
        "Bố có 300.000 đồng và cần mua tổng cộng 4 kg cá (50.000đ/kg) với thịt lợn (90.000đ/kg). Con hãy lập hai phương trình điều kiện rồi dùng nút + / - để cân chỉnh giỏ hàng thật hợp lý nhé!",
      suggestedFollowUps: [
        "Hai phương trình điều kiện viết như thế nào ạ?",
        "Con nên thử chọn số kg cá trước thế nào?",
      ],
    };
  }

  // Mission 5
  if (q.includes("mã") || q.includes("mở") || q.includes("khóa")) {
    return {
      reply:
        "Chiếc hộp bí mật sẽ mở khi con ghép đúng giá một phần bánh (x) và giá một chai nước (y) sau khi giải xong hệ phương trình ở Chặng 2. Bố bật mí: hãy đọc kỹ quy tắc ghép 4 chữ số ngay trên ổ khóa nhé!",
      suggestedFollowUps: [
        "Gợi ý bước giải hệ 2x + 3y = 390 và 3x + 2y = 410 ạ?",
        "Kiểm tra lại ẩn x và y của Chặng 1 thế nào?",
      ],
    };
  }
  return {
    reply:
      "Đây là thử thách cuối cùng để mở chiếc hộp bữa tiệc! Con làm từng chặng một: chọn ẩn cho bánh và nước ở Chặng 1, lập và giải hệ phương trình ở Chặng 2, rồi dùng nghiệm ghép thành mã khóa nhé.",
    suggestedFollowUps: [
      "Chặng 1 con đặt x, y theo đơn vị gì ạ?",
      "Hệ 2x + 3y = 390 và 3x + 2y = 410 giải nhanh bằng cách nào?",
    ],
  };
}

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced?.[1]) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function isTransientGeminiError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  const status = typeof (err as { status?: number })?.status === "number"
    ? (err as { status: number }).status
    : undefined;
  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    msg.includes("429") ||
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("fetch failed")
  );
}

async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isTransientGeminiError(err)) {
        await new Promise((r) => setTimeout(r, 450 * attempt));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

app.get("/api/ai-status", (_req, res) => {
  res.json({
    configured: isGeminiConfigured(),
    mode: isGeminiConfigured() ? "live" : "demo",
  });
});

app.post("/api/ask-dad", async (req, res) => {
  const payload = (req.body || {}) as AskDadPayload;
  const question = typeof payload.question === "string" ? payload.question.trim() : "";

  if (!question) {
    res.status(400).json({ error: "Con hãy nhập câu hỏi cho Bố trước nhé." });
    return;
  }

  if (question.length > 500) {
    res.status(400).json({ error: "Câu hỏi hơi dài, con viết ngắn gọn dưới 500 ký tự nhé." });
    return;
  }

  if (!isGeminiConfigured()) {
    const demo = buildDemoDadReply(payload);
    res.json({
      mode: "demo",
      reply: demo.reply,
      suggestedFollowUps: demo.suggestedFollowUps,
    });
    return;
  }

  try {
    const ai = getGeminiClient();
    const historySnippet = Array.isArray(payload.chatHistory)
      ? payload.chatHistory
          .slice(-6)
          .map((m) => `${m.role === "student" ? "Con" : "Bố"}: ${m.text}`)
          .join("\n")
      : "";

    const systemInstruction = `
Bạn là nhân vật Bố trong trò chơi giáo dục Toán lớp 9 "Math Family – Nhiệm vụ cùng Bố" (theo Chương trình GDPT 2018, SGK Kết nối tri thức).
Phong cách & vai trò:
- Giao tiếp bằng tiếng Việt tự nhiên, ấm áp, gần gũi, xưng hô "Bố" và "con".
- Trả lời ngắn gọn (tối đa 3–4 câu súc tích), vừa vặn trong bong bóng hội thoại cạnh nhân vật Bố, không dùng markdown rườm rà hay tiêu đề dài dòng.
- Vai trò sư phạm: gợi mở từng bước, giải thích bản chất toán học, phân tích lỗi sai cụ thể nếu học sinh đang vướng.
- TUYỆT ĐỐI KHÔNG tiết lộ đáp án cuối cùng, nghiệm số (x, y) hay mã mở khóa trực tiếp khi học sinh chưa tự giải xong.
- KHÔNG bịa thêm dữ kiện làm sai lệch bài toán chuẩn của nhiệm vụ hiện tại.
- KHÔNG tự ý chấm điểm hay nói rằng con đã mở khóa nhiệm vụ.
`.trim();

    const userPrompt = `
Ngữ cảnh nhiệm vụ hiện tại:
- Nhiệm vụ ${payload.missionId ?? 1}: ${payload.missionTitle ?? "Nhiệm vụ Toán học"}
- Bước đang làm: ${payload.currentStep ?? "Đang suy luận"}
- Dữ kiện bài toán: ${payload.problemContext ?? "Giải bài toán bằng cách lập hệ phương trình bậc nhất hai ẩn."}
- Trạng thái thao tác hiện tại của con: ${payload.studentState ?? "Chưa gửi đáp án"}
${historySnippet ? `\nLịch sử trò chuyện gần đây:\n${historySnippet}` : ""}

Câu hỏi mới của con: "${question}"

Hãy trả lời dưới dạng JSON gồm:
- reply: lời đáp của Bố (2-4 câu ngắn gọn, gợi mở, không lộ đáp án)
- suggestedFollowUps: mảng 2 câu hỏi gợi ý ngắn để con có thể bấm hỏi tiếp
`.trim();

    const response = await callWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              suggestedFollowUps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ["reply", "suggestedFollowUps"],
          },
        },
      })
    );

    const rawText = (response.text ?? "").trim();
    let parsed: { reply?: string; suggestedFollowUps?: string[] } = {};
    try {
      parsed = JSON.parse(extractJsonString(rawText)) as {
        reply?: string;
        suggestedFollowUps?: string[];
      };
    } catch {
      if (rawText) {
        parsed = { reply: rawText, suggestedFollowUps: [] };
      }
    }

    res.json({
      mode: "live",
      reply:
        parsed.reply ||
        "Con thử đọc lại dữ kiện của bài toán rồi xác định hai đại lượng chưa biết trước nhé!",
      suggestedFollowUps: Array.isArray(parsed.suggestedFollowUps)
        ? parsed.suggestedFollowUps.slice(0, 2)
        : [],
    });
  } catch (error) {
    console.error("Gemini /api/ask-dad error:", error);
    const errMsg = error instanceof Error ? error.message : String(error);
    if (errMsg.includes("API_KEY_INVALID") || errMsg.includes("PERMISSION_DENIED") || errMsg.includes("403")) {
      res.status(502).json({
        error: "Khóa API AI chưa hợp lệ hoặc chưa đủ quyền. Vui lòng kiểm tra GEMINI_API_KEY trong Settings > Secrets.",
      });
      return;
    }
    if (errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("429")) {
      res.status(429).json({
        error: "Hệ thống AI đang bận hoặc hết hạn mức tạm thời. Con thử hỏi lại sau vài giây nhé!",
      });
      return;
    }
    res.status(502).json({
      error: "Bố đang suy nghĩ bị gián đoạn một chút, con thử hỏi lại sau vài giây nhé!",
    });
  }
});

// Deterministic verified generator for "Luyện tập thêm cùng Bố" (Section IX.6)
interface VerifiedPracticeProblem {
  title: string;
  story: string;
  itemA: string;
  itemB: string;
  unit: string;
  a1: number;
  b1: number;
  c1: number;
  a2: number;
  b2: number;
  c2: number;
  solX: number;
  solY: number;
  source: "live" | "demo";
}

function createVerifiedDemoProblem(): VerifiedPracticeProblem {
  const presets = [
    {
      title: "Mua đồ trang trí tiệc",
      story: "Bố mua thêm bóng bay và ruy băng cho phòng khách. Lần 1 mua 3 túi bóng bay và 2 cuộn ruy băng hết 130 nghìn đồng. Lần 2 mua 2 túi bóng bay và 3 cuộn ruy băng hết 120 nghìn đồng.",
      itemA: "1 túi bóng bay",
      itemB: "1 cuộn ruy băng",
      unit: "nghìn đồng",
      a1: 3,
      b1: 2,
      solX: 30,
      solY: 20,
      a2: 2,
      b2: 3,
    },
    {
      title: "Chuẩn bị trái cây tráng miệng",
      story: "Trong giỏ hoa quả có táo và cam. Túi thứ nhất gồm 2 kg táo và 1 kg cam giá 115 nghìn đồng. Túi thứ hai gồm 1 kg táo và 3 kg cam giá 145 nghìn đồng.",
      itemA: "1 kg táo",
      itemB: "1 kg cam",
      unit: "nghìn đồng",
      a1: 2,
      b1: 1,
      solX: 40,
      solY: 35,
      a2: 1,
      b2: 3,
    },
    {
      title: "Vé xem phim cuối tuần",
      story: "Cả nhà đi xem phim sau bữa tiệc. Nhóm A mua 2 vé người lớn và 3 vé trẻ em hết 410 nghìn đồng. Nhóm B mua 3 vé người lớn và 1 vé trẻ em hết 370 nghìn đồng.",
      itemA: "1 vé người lớn",
      itemB: "1 vé trẻ em",
      unit: "nghìn đồng",
      a1: 2,
      b1: 3,
      solX: 100,
      solY: 70,
      a2: 3,
      b2: 1,
    },
  ];
  const pick = presets[Math.floor(Math.random() * presets.length)];
  return {
    title: pick.title,
    story: pick.story,
    itemA: pick.itemA,
    itemB: pick.itemB,
    unit: pick.unit,
    a1: pick.a1,
    b1: pick.b1,
    c1: pick.a1 * pick.solX + pick.b1 * pick.solY,
    a2: pick.a2,
    b2: pick.b2,
    c2: pick.a2 * pick.solX + pick.b2 * pick.solY,
    solX: pick.solX,
    solY: pick.solY,
    source: "demo",
  };
}

function verifyMathProblem(candidate: {
  title: string;
  story: string;
  itemA: string;
  itemB: string;
  unit: string;
  a1: number;
  b1: number;
  c1: number;
  a2: number;
  b2: number;
  c2: number;
}): VerifiedPracticeProblem | null {
  const { a1, b1, c1, a2, b2, c2 } = candidate;
  if (
    ![a1, b1, c1, a2, b2, c2].every((n) => Number.isFinite(n) && Number.isInteger(n) && n > 0)
  ) {
    return null;
  }
  const det = a1 * b2 - a2 * b1;
  if (det === 0) return null;
  const numX = c1 * b2 - c2 * b1;
  const numY = a1 * c2 - a2 * c1;
  if (numX % det !== 0 || numY % det !== 0) return null;
  const solX = numX / det;
  const solY = numY / det;
  if (solX <= 0 || solY <= 0 || solX > 1000 || solY > 1000) return null;
  if (a1 * solX + b1 * solY !== c1 || a2 * solX + b2 * solY !== c2) return null;

  return {
    ...candidate,
    solX,
    solY,
    source: "live",
  };
}

app.post("/api/practice-question", async (req, res) => {
  const payload = (req.body || {}) as PracticeQuestionPayload;

  if (!isGeminiConfigured()) {
    res.json(createVerifiedDemoProblem());
    return;
  }

  try {
    const ai = getGeminiClient();
    const response = await callWithRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: `Tạo 1 bài toán thực tế ngắn gọn về gia đình/mua sắm cho học sinh lớp 9 (giải bằng hệ phương trình bậc nhất hai ẩn), với hệ số nguyên dương nhỏ (1..5), nghiệm nguyên dương đẹp (10..150 nghìn đồng), hai phương trình độc lập tuyến tính (a1*b2 != a2*b1). Chủ đề gợi ý: ${payload.topicHint || "chuẩn bị tiệc gia đình"}. Kiểm tra kỹ c1 = a1*x + b1*y và c2 = a2*x + b2*y trước khi trả JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              story: { type: Type.STRING },
              itemA: { type: Type.STRING },
              itemB: { type: Type.STRING },
              unit: { type: Type.STRING },
              a1: { type: Type.INTEGER },
              b1: { type: Type.INTEGER },
              c1: { type: Type.INTEGER },
              a2: { type: Type.INTEGER },
              b2: { type: Type.INTEGER },
              c2: { type: Type.INTEGER },
            },
            required: ["title", "story", "itemA", "itemB", "unit", "a1", "b1", "c1", "a2", "b2", "c2"],
          },
        },
      })
    );

    const raw = JSON.parse(extractJsonString(response.text ?? "{}"));
    const verified = verifyMathProblem(raw);
    if (!verified) {
      res.json(createVerifiedDemoProblem());
      return;
    }
    res.json(verified);
  } catch (error) {
    console.error("Practice question error:", error);
    const errMsg = error instanceof Error ? error.message : String(error);
    if (errMsg.includes("API_KEY_INVALID") || errMsg.includes("PERMISSION_DENIED") || errMsg.includes("403")) {
      res.status(502).json({
        error: "Khóa API AI chưa hợp lệ. Vui lòng kiểm tra GEMINI_API_KEY trong Settings > Secrets.",
      });
      return;
    }
    res.status(502).json({
      error: "Không thể tạo bài luyện tập mới lúc này. Con thử lại sau nhé!",
    });
  }
});

async function startServer() {
  const distDir = path.resolve(__dirname, "dist");
  const hasBuiltDist = fs.existsSync(path.join(distDir, "index.html"));
  const isProduction =
    process.env.NODE_ENV === "production" ||
    (process.env.RENDER === "true" && hasBuiltDist);

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Math Family server listening on http://localhost:${PORT}`);
  });
}

startServer();
