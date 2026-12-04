import { useState } from "react";
import confetti from "canvas-confetti";
import { KeyRound, Lock, LockOpen, ShieldCheck } from "lucide-react";
import { useTransparentCutout } from "../components/CutoutImage";
import { CakeSvg, WaterBottleSvg } from "../components/FoodIllustrations";
import { MathExpression } from "../components/MathExpression";
import { FeedbackPanel } from "../components/SharedModals";
import { TREASURE_CHEST_IMAGE } from "../data/missions";
import { checkEquationSystem, parseNumericInput } from "../services/validationService";
import { DadExpression } from "../types/game";

interface Mission5Props {
  onStepChange: (stepLabel: string, studentState: string) => void;
  onDadFeedback: (text: string, expr: DadExpression) => void;
  onWrongAttempt: () => void;
  onComplete: (wrongAttempts: number) => void;
  isAlreadyCompleted: boolean;
}

const computeExpectedLockCode = (x: number, y: number) => `${x}${y}`;

export function Mission5EscapeRoom({
  onStepChange,
  onDadFeedback,
  onWrongAttempt,
  onComplete,
}: Mission5Props) {
  const chestCutout = useTransparentCutout(TREASURE_CHEST_IMAGE, 48);

  // Strictly sequential 4 steps: 1 = Chọn ẩn, 2 = Lập hệ PT, 3 = Giải hệ tìm (x,y), 4 = Nhập mã mở hộp
  const [stage, setStage] = useState<1 | 2 | 3 | 4>(1);

  const [cakeVar, setCakeVar] = useState("");
  const [drinkVar, setDrinkVar] = useState("");

  const [eq1Input, setEq1Input] = useState("");
  const [eq2Input, setEq2Input] = useState("");

  const [solXInput, setSolXInput] = useState("");
  const [solYInput, setSolYInput] = useState("");

  const [lockCode, setLockCode] = useState("");
  const [chestOpened, setChestOpened] = useState(false);

  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error" | "info";
    message: string;
  }>({ status: "idle", message: "" });

  const handleCheckStage1 = () => {
    if (!cakeVar || !drinkVar) {
      setFeedback({ status: "error", message: "Con hãy chọn ý nghĩa cho cả ẩn x và ẩn y nhé." });
      return;
    }

    if (cakeVar === "price_cake" && drinkVar === "price_drink") {
      setFeedback({ status: "idle", message: "" });
      setStage(2);
      onStepChange("Chặng 2/3: Lập hệ phương trình", "Đã hoàn thành Chặng 1 chọn ẩn");
      onDadFeedback("Chính xác! Bây giờ con viết hai phương trình biểu diễn hai gói bánh và nước nhé.", "encouraging");
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: "Chưa đúng rồi! Số phần bánh và chai nước đều đã cho, đại lượng cần tìm là giá tiền mỗi món.",
      });
      onDadFeedback("Con đọc kỹ đơn vị tính: giá tiền của 1 phần bánh và 1 chai nước nhé!", "thinking");
    }
  };

  const handleCheckEquations = () => {
    const sysCheck = checkEquationSystem(
      eq1Input,
      eq2Input,
      { a: 2, b: 3, c: 390 },
      { a: 3, b: 2, c: 410 }
    );

    if (sysCheck.valid) {
      setFeedback({ status: "idle", message: "" });
      setStage(3);
      onStepChange("Chặng 2/3: Giải hệ tìm x và y", "Đã lập đúng hệ phương trình");
      onDadFeedback("Hệ phương trình chuẩn rồi! Giờ con giải hệ để tìm giá bánh và nước nhé.", "encouraging");
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: sysCheck.scaledWarning
          ? "Con dùng đơn vị nghìn đồng nên vế phải là 390 và 410 nhé!"
          : "Hệ phương trình chưa khớp với 2 gói hàng (2 bánh + 3 nước = 390; 3 bánh + 2 nước = 410).",
      });
      onDadFeedback("Con đối chiếu lại số phần bánh và số chai nước trên bàn tiệc nhé!", "concerned");
    }
  };

  const handleCheckSolution = () => {
    const xVal = parseNumericInput(solXInput);
    const yVal = parseNumericInput(solYInput);

    if (xVal === null || yVal === null) {
      setFeedback({ status: "error", message: "Con nhập số hợp lệ cho cả x và y nhé." });
      return;
    }

    if (xVal === 90 && yVal === 70) {
      setFeedback({ status: "idle", message: "" });
      setStage(4);
      onStepChange("Chặng 3/3: Nhập mật mã mở hộp quà", "Đã giải được x = 90, y = 70");
      onDadFeedback("Tuyệt vời! Bố tin con sẽ mở khóa thành công chiếc hộp ở chặng cuối cùng này!", "encouraging");
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: `Kiểm tra lại: 2·${xVal} + 3·${yVal} = ${2 * xVal + 3 * yVal} (cần 390). Mẹo: cộng 2 phương trình lại được 5(x + y) = 800 đấy!`,
      });
      onDadFeedback("Con thử cộng hai phương trình để tìm x + y = 160 trước xem sao!", "thinking");
    }
  };

  const handleOpenChest = () => {
    const cleaned = lockCode.replace(/\s+/g, "");
    const expected = computeExpectedLockCode(90, 70);

    if (cleaned === expected) {
      setChestOpened(true);
      setFeedback({
        status: "success",
        message: "TÁCH! Ổ khóa vàng đã bật mở! Chúc mừng con đã hoàn thành bữa tiệc gia đình!",
      });
      onDadFeedback("Tuyệt vời! Bữa tiệc gia đình bất ngờ đã sẵn sàng rồi! Bố tự hào về con lắm!", "celebrating");

      try {
        confetti({
          particleCount: 110,
          spread: 75,
          origin: { y: 0.6 },
          colors: ["#FFD36A", "#3D83D5", "#FF9C66", "#BCE9D9", "#D84D7E"],
        });
      } catch {
        // Ignore confetti failures
      }

      onComplete(wrongCount);
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: "Mật mã chưa đúng! Con đọc kỹ quy tắc ghép 2 chữ số của x rồi đến 2 chữ số của y.",
      });
      onDadFeedback("Con ghép đúng thứ tự: giá bánh (x) đứng trước, giá nước (y) đứng sau nhé!", "concerned");
    }
  };

  const progressStageNum = stage === 1 ? 1 : stage === 2 || stage === 3 ? 2 : 3;

  return (
    <div className="flex flex-col gap-3 h-full min-h-0">
      {/* 3-Stage Escape Progress Track */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
          {[
            { n: 1, t: "1. Chọn chìa khóa (Đặt ẩn)" },
            { n: 2, t: "2. Giải mã hệ (Lập & giải)" },
            { n: 3, t: "3. Mở khóa hộp (Nhập mã)" },
          ].map((s) => (
            <span
              key={s.n}
              className={`rounded-lg px-2.5 py-1 ${
                progressStageNum === s.n && !chestOpened
                  ? "bg-[#D84D7E] text-white shadow-xs"
                  : progressStageNum > s.n || chestOpened
                  ? "bg-[#BCE9D9] text-[#183B63]"
                  : "bg-white/80 text-[#26364A]/55 border border-[#183B63]/10"
              }`}
            >
              {s.t}
            </span>
          ))}
        </div>
        <span className="text-xs font-black text-[#D84D7E]">Chặng {progressStageNum}/3</span>
      </div>

      <div className="grid gap-3.5 lg:grid-cols-12 items-stretch flex-1 min-h-0">
        {/* Left Visual Stage: Party Bundles + Transparent Cutout 3D Treasure Chest */}
        <div className="lg:col-span-5 rounded-2xl border-2 border-[#D84D7E]/25 bg-gradient-to-b from-[#FFF5F8] to-[#FFE9F0] p-3.5 shadow-sm flex flex-col justify-between items-center gap-2">
          <div className="w-full grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-[#FFD36A] bg-white p-2 flex items-center gap-2 shadow-xs">
              <CakeSvg className="h-8 w-8 shrink-0" />
              <div className="text-[11px] leading-tight">
                <p className="font-black text-[#183B63]">Gói 1: 390k</p>
                <p className="font-bold text-[#26364A]/75">2 bánh + 3 nước</p>
              </div>
            </div>
            <div className="rounded-xl border border-[#3D83D5]/35 bg-white p-2 flex items-center gap-2 shadow-xs">
              <WaterBottleSvg className="h-8 w-8 shrink-0" />
              <div className="text-[11px] leading-tight">
                <p className="font-black text-[#183B63]">Gói 2: 410k</p>
                <p className="font-bold text-[#26364A]/75">3 bánh + 2 nước</p>
              </div>
            </div>
          </div>

          <div className="relative flex-1 flex flex-col items-center justify-center py-1">
            <div className="absolute h-36 w-36 rounded-full bg-[#FFD36A]/45 blur-2xl pointer-events-none" />
            <img
              src={chestCutout}
              alt="Hộp quà bí mật bữa tiệc"
              referrerPolicy="no-referrer"
              className="relative z-10 h-36 sm:h-44 w-auto object-contain drop-shadow-[0_14px_20px_rgba(24,59,99,0.32)]"
            />
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-black shadow-xs ${
              chestOpened ? "bg-[#25A57A] text-white" : "bg-[#183B63] text-[#FFD36A]"
            }`}
          >
            {chestOpened ? (
              <>
                <LockOpen className="h-3.5 w-3.5" /> ĐÃ MỞ KHÓA HỘP QUÀ!
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" /> Ổ KHÓA BÍ MẬT ({progressStageNum}/3)
              </>
            )}
          </div>
        </div>

        {/* Right Action Stage: One Step at a Time */}
        <div className="lg:col-span-7 rounded-2xl border-2 border-[#3D83D5]/20 bg-white/95 p-4 shadow-sm flex flex-col justify-between gap-2.5">
          {stage === 1 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-[#D84D7E]" />
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#D84D7E]">Chặng 1 / 3</p>
                  <h3 className="font-display text-lg font-black text-[#183B63]">
                    Chọn chìa khóa đặt ẩn đúng
                  </h3>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-[#183B63]">
                    Ẩn <MathExpression latex="x" /> biểu diễn:
                  </p>
                  {[
                    { id: "price_cake", label: "Giá tiền 1 phần bánh (nghìn đồng)" },
                    { id: "qty_cake", label: "Số phần bánh cần chuẩn bị" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCakeVar(opt.id)}
                      className={`w-full rounded-xl border-2 px-3 py-2 text-left text-xs font-bold cursor-pointer ${
                        cakeVar === opt.id
                          ? "border-[#D84D7E] bg-[#FFE4EE] text-[#183B63]"
                          : "border-[#183B63]/12 bg-white text-[#26364A]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-[#183B63]">
                    Ẩn <MathExpression latex="y" /> biểu diễn:
                  </p>
                  {[
                    { id: "qty_drink", label: "Số chai nước trong buổi tiệc" },
                    { id: "price_drink", label: "Giá tiền 1 chai nước (nghìn đồng)" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDrinkVar(opt.id)}
                      className={`w-full rounded-xl border-2 px-3 py-2 text-left text-xs font-bold cursor-pointer ${
                        drinkVar === opt.id
                          ? "border-[#D84D7E] bg-[#FFE4EE] text-[#183B63]"
                          : "border-[#183B63]/12 bg-white text-[#26364A]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckStage1}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Xác nhận & Sang Chặng 2
              </button>
            </div>
          )}

          {stage === 2 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#3D83D5]" />
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#D84D7E]">Chặng 2 / 3 · Lập hệ</p>
                  <h3 className="font-display text-lg font-black text-[#183B63]">
                    Lập hệ phương trình từ bàn tiệc
                  </h3>
                </div>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    Phương trình Gói 1 (2 phần bánh + 3 chai nước = 390 nghìn):
                  </label>
                  <input
                    type="text"
                    value={eq1Input}
                    onChange={(e) => setEq1Input(e.target.value)}
                    placeholder="Nhập phương trình thứ nhất..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-sm font-bold text-[#183B63] focus:border-[#D84D7E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    Phương trình Gói 2 (3 phần bánh + 2 chai nước = 410 nghìn):
                  </label>
                  <input
                    type="text"
                    value={eq2Input}
                    onChange={(e) => setEq2Input(e.target.value)}
                    placeholder="Nhập phương trình thứ hai..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-sm font-bold text-[#183B63] focus:border-[#D84D7E] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckEquations}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Kiểm tra hệ phương trình
              </button>
            </div>
          )}

          {stage === 3 && (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#D84D7E]">Chặng 2 / 3 · Giải hệ</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Giải hệ tìm giá bánh và nước
                </h3>
                <div className="mt-1.5 rounded-xl bg-[#FFE4EE]/55 px-3 py-2 text-xs font-bold text-[#183B63]">
                  <MathExpression latex="\begin{cases} 2x + 3y = 390 \\ 3x + 2y = 410 \end{cases}" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    Giá 1 phần bánh (<MathExpression latex="x" />):
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={solXInput}
                    onChange={(e) => setSolXInput(e.target.value)}
                    placeholder="Nghìn đồng..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-base font-black text-[#183B63] tabular-nums focus:border-[#D84D7E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    Giá 1 chai nước (<MathExpression latex="y" />):
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={solYInput}
                    onChange={(e) => setSolYInput(e.target.value)}
                    placeholder="Nghìn đồng..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-base font-black text-[#183B63] tabular-nums focus:border-[#D84D7E] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckSolution}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Xác nhận nghiệm & Sang Chặng 3
              </button>
            </div>
          )}

          {stage === 4 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-[#D84D7E]" />
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#D84D7E]">Chặng 3 / 3</p>
                  <h3 className="font-display text-lg font-black text-[#183B63]">
                    Nhập mật mã mở hộp bí mật
                  </h3>
                </div>
              </div>

              <div className="rounded-xl bg-[#FFE4EE]/60 border border-[#D84D7E]/30 p-3 text-xs sm:text-sm text-[#183B63]">
                <p className="font-black">Quy tắc ổ khóa 4 chữ số:</p>
                <p>
                  Ghép 2 chữ số của giá bánh (<MathExpression latex="x" />) rồi đến 2 chữ số của giá nước (<MathExpression latex="y" />).
                </p>
              </div>

              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                disabled={chestOpened}
                value={lockCode}
                onChange={(e) => setLockCode(e.target.value.replace(/\D/g, ""))}
                placeholder="● ● ● ●"
                className="w-full rounded-2xl border-2 border-[#D84D7E]/45 bg-white py-2.5 text-center font-display text-3xl font-black tracking-[0.5em] text-[#183B63] tabular-nums focus:border-[#D84D7E] focus:outline-none"
              />

              <button
                type="button"
                disabled={chestOpened}
                onClick={handleOpenChest}
                className="mf-btn-gold w-full rounded-xl py-2.5 text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {chestOpened ? "Chiếc hộp đã mở!" : "Mở hộp quà bữa tiệc"}
              </button>
            </div>
          )}

          <FeedbackPanel status={feedback.status} message={feedback.message} />
        </div>
      </div>
    </div>
  );
}
