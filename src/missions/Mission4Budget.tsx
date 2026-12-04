import { useState } from "react";
import { AlertCircle, CheckCircle2, Minus, Plus, Scale, ShoppingBag } from "lucide-react";
import { FishSvg, PorkSvg } from "../components/FoodIllustrations";
import { MathExpression } from "../components/MathExpression";
import { FeedbackPanel } from "../components/SharedModals";
import {
  checkBudgetConditionInput,
  isEquivalentLinearEquation,
} from "../services/validationService";
import { DadExpression } from "../types/game";

interface Mission4Props {
  onStepChange: (stepLabel: string, studentState: string) => void;
  onDadFeedback: (text: string, expr: DadExpression) => void;
  onWrongAttempt: () => void;
  onComplete: (wrongAttempts: number) => void;
  isAlreadyCompleted: boolean;
}

const BUDGET_VND = 300_000;
const TARGET_HALF_KG = 8; // 4.0 kg = 8 * 0.5 kg
const FISH_PRICE_VND = 50_000;
const PORK_PRICE_VND = 90_000;

export function Mission4Budget({
  onStepChange,
  onDadFeedback,
  onWrongAttempt,
  onComplete,
}: Mission4Props) {
  const [step, setStep] = useState<1 | 2>(1);

  // Integer half-kg storage for exact arithmetic (0..8 => 0..4 kg in 0.5 kg steps)
  const [fishHalfKg, setFishHalfKg] = useState<number>(3); // 1.5 kg initial visual
  const [porkHalfKg, setPorkHalfKg] = useState<number>(4); // 2.0 kg initial visual

  const [eqWeightInput, setEqWeightInput] = useState("");
  const [eqBudgetInput, setEqBudgetInput] = useState("");
  const [cartCompleted, setCartCompleted] = useState(false);

  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error" | "info";
    message: string;
  }>({ status: "idle", message: "" });

  const fishKg = fishHalfKg / 2;
  const porkKg = porkHalfKg / 2;
  const totalHalfKg = fishHalfKg + porkHalfKg;
  const totalKg = totalHalfKg / 2;

  const fishCost = (fishHalfKg * FISH_PRICE_VND) / 2;
  const porkCost = (porkHalfKg * PORK_PRICE_VND) / 2;
  const totalCost = fishCost + porkCost;
  const remainingVnd = BUDGET_VND - totalCost;

  const formatVnd = (n: number) => n.toLocaleString("vi-VN") + "đ";
  const formatKg = (n: number) => n.toLocaleString("vi-VN") + " kg";

  const handleFishChange = (kgValue: number) => {
    const snapped = Math.max(0, Math.min(8, Math.round(kgValue * 2)));
    setFishHalfKg(snapped);
    onStepChange(
      "Bước 2/2: Điều chỉnh thanh trượt",
      `Giỏ hàng: ${snapped / 2} kg cá + ${porkKg} kg thịt lợn = ${formatVnd(
        (snapped * FISH_PRICE_VND) / 2 + porkCost
      )}`
    );
  };

  const handlePorkChange = (kgValue: number) => {
    const snapped = Math.max(0, Math.min(8, Math.round(kgValue * 2)));
    setPorkHalfKg(snapped);
    onStepChange(
      "Bước 2/2: Điều chỉnh thanh trượt",
      `Giỏ hàng: ${fishKg} kg cá + ${snapped / 2} kg thịt lợn = ${formatVnd(
        fishCost + (snapped * PORK_PRICE_VND) / 2
      )}`
    );
  };

  const handleCheckEquations = () => {
    const wCheck = isEquivalentLinearEquation(eqWeightInput, { a: 1, b: 1, c: 4 });
    const bCheck = checkBudgetConditionInput(eqBudgetInput);

    if (wCheck.match && bCheck.valid) {
      setFeedback({ status: "idle", message: "" });
      setStep(2);
      onStepChange("Bước 2/2: Điều chỉnh thanh trượt chốt giỏ hàng", "Đã lập đúng hệ phương trình ngân sách");
      onDadFeedback(
        "Giỏi lắm! Bây giờ con giải hệ vừa lập rồi kéo hai thanh trượt để cân đúng số kg nhé!",
        "encouraging"
      );
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      if (bCheck.scaledWarning) {
        setFeedback({
          status: "error",
          message: "Con chú ý đơn vị tiền là nghìn đồng nên viết 50x + 90y = 300 nhé!",
        });
      } else {
        setFeedback({
          status: "error",
          message:
            "Chưa khớp rồi! Tổng khối lượng 4 kg là x + y = 4, còn tổng chi phí (nghìn đồng) là 50x + 90y = 300.",
        });
      }
      onDadFeedback("Con nhìn bảng giá: cá 50 nghìn/kg, thịt lợn 90 nghìn/kg và tổng khối lượng 4 kg nhé!", "thinking");
    }
  };

  const handleCheckCart = () => {
    if (totalHalfKg !== TARGET_HALF_KG) {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: `Tổng khối lượng đang là ${formatKg(totalKg)}, chưa đúng mục tiêu 4 kg thực phẩm.`,
      });
      onDadFeedback("Bố cần mua đủ đúng 4 kg thực phẩm con nhé!", "concerned");
      return;
    }

    if (fishHalfKg === 0 || porkHalfKg === 0) {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: "Giỏ hàng cần có cả cá và thịt lợn (x > 0 và y > 0).",
      });
      return;
    }

    if (totalCost > BUDGET_VND) {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: `Tổng tiền ${formatVnd(totalCost)} đã vượt ngân sách 300.000đ! Con kéo giảm thịt lợn xuống nhé.`,
      });
      onDadFeedback("Ví của Bố chỉ có 300.000đ thôi, con kéo giảm thịt lợn và tăng cá lên nhé!", "concerned");
      return;
    }

    if (fishHalfKg === 3 && porkHalfKg === 5) {
      setCartCompleted(true);
      setFeedback({
        status: "success",
        message:
          "Chính xác tuyệt đối! 1,5 kg cá (75.000đ) + 2,5 kg thịt lợn (225.000đ) = đúng 4 kg và vừa khít 300.000đ!",
      });
      onDadFeedback("Tuyệt vời! 1,5 kg cá và 2,5 kg thịt lợn vừa đủ 4 kg lại vừa khít 300.000đ!", "celebrating");
      onComplete(wrongCount);
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "info",
        message: `Giỏ hàng ${formatKg(fishKg)} cá + ${formatKg(porkKg)} thịt lợn hết ${formatVnd(
          totalCost
        )} (dư ${formatVnd(remainingVnd)}). Để dùng trọn 300.000đ theo nghiệm của hệ, con kéo thêm nửa cân thịt lợn và giảm nửa cân cá xem sao!`,
      });
      onDadFeedback("Gần chuẩn rồi! Con giải hệ x + y = 4 và 50x + 90y = 300 để tìm đúng số kg nhé.", "explaining");
    }
  };

  const weightOk = totalHalfKg === TARGET_HALF_KG;
  const budgetOk = totalCost <= BUDGET_VND;

  return (
    <div className="flex flex-col gap-3 h-full min-h-0">
      {/* Compact Step Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
          {[
            { n: 1, t: "1. Lập hệ phương trình điều kiện" },
            { n: 2, t: "2. Điều chỉnh thanh trượt chốt giỏ hàng" },
          ].map((s) => (
            <span
              key={s.n}
              className={`rounded-lg px-2.5 py-1 ${
                step === s.n
                  ? "bg-[#E8873E] text-white shadow-xs"
                  : step > s.n
                  ? "bg-[#BCE9D9] text-[#183B63]"
                  : "bg-white/80 text-[#26364A]/55 border border-[#183B63]/10"
              }`}
            >
              {s.t}
            </span>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFF0DB] border border-[#E8873E]/35 px-2.5 py-1 text-xs font-black text-[#183B63]">
          <Scale className="h-3.5 w-3.5 text-[#E8873E]" /> Mục tiêu: 4 kg · Ngân sách 300.000đ
        </span>
      </div>

      {/* STEP 1: Set up the 2 equations */}
      {step === 1 && (
        <div className="grid gap-3.5 lg:grid-cols-12 items-stretch flex-1 min-h-0">
          {/* Price Cards + Budget Target */}
          <div className="lg:col-span-5 rounded-2xl border-2 border-[#E8873E]/25 bg-white/95 p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
            <p className="text-xs font-extrabold text-[#183B63]">Bảng giá thực phẩm tươi:</p>
            <div className="space-y-2">
              <div className="rounded-xl border-2 border-[#3D83D5]/35 bg-[#F4F9FF] p-3 flex items-center gap-3">
                <FishSvg className="h-11 w-11 shrink-0" />
                <div>
                  <p className="font-display text-sm font-black text-[#183B63]">
                    Cá (<MathExpression latex="x" /> kg)
                  </p>
                  <p className="text-xs font-extrabold text-[#3D83D5]">50.000đ / kg</p>
                </div>
              </div>

              <div className="rounded-xl border-2 border-[#FF9C66]/45 bg-[#FFF7F2] p-3 flex items-center gap-3">
                <PorkSvg className="h-11 w-11 shrink-0" />
                <div>
                  <p className="font-display text-sm font-black text-[#183B63]">
                    Thịt lợn (<MathExpression latex="y" /> kg)
                  </p>
                  <p className="text-xs font-extrabold text-[#D16834]">90.000đ / kg</p>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[#183B63] p-3 text-white text-xs space-y-1">
              <p className="font-extrabold text-[#FFD36A]">Yêu cầu giỏ hàng của Bố:</p>
              <p>• Tổng khối lượng cần mua: <strong>4 kg</strong></p>
              <p>• Tổng chi phí dùng trọn ngân sách: <strong>300.000đ</strong> (300 nghìn)</p>
            </div>
          </div>

          {/* Equation Input Card */}
          <div className="lg:col-span-7 rounded-2xl border-2 border-[#3D83D5]/20 bg-white/95 p-4 shadow-sm flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#E8873E]">Bước 1 / 2</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Biểu diễn điều kiện khối lượng và ngân sách
                </h3>
                <p className="text-xs text-[#26364A]/80 mt-0.5">
                  Gọi <MathExpression latex="x" /> (kg) là số kg cá và <MathExpression latex="y" /> (kg) là số kg thịt lợn (đơn vị tiền: <strong>nghìn đồng</strong>):
                </p>
              </div>

              <div className="space-y-2.5 rounded-xl bg-[#FFF9EF] border border-[#183B63]/12 p-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    1) Phương trình tổng khối lượng (4 kg):
                  </label>
                  <input
                    type="text"
                    value={eqWeightInput}
                    onChange={(e) => setEqWeightInput(e.target.value)}
                    placeholder="Nhập phương trình biểu diễn tổng khối lượng..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-sm font-bold text-[#183B63] focus:border-[#E8873E] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    2) Phương trình tổng tiền (300 nghìn đồng):
                  </label>
                  <input
                    type="text"
                    value={eqBudgetInput}
                    onChange={(e) => setEqBudgetInput(e.target.value)}
                    placeholder="Nhập phương trình biểu diễn tổng chi phí..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-sm font-bold text-[#183B63] focus:border-[#E8873E] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckEquations}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Xác nhận hệ & Mở thanh trượt chọn thực phẩm
              </button>
            </div>

            <FeedbackPanel status={feedback.status} message={feedback.message} />
          </div>
        </div>
      )}

      {/* STEP 2: Interactive Dual Sliders + Live Summary Bar (Matches Mockup!) */}
      {step === 2 && (
        <div className="flex flex-col justify-between gap-3 flex-1 min-h-0">
          <div className="rounded-xl bg-[#EEF5FD] border border-[#3D83D5]/25 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#183B63]">
            <span>
              Giải hệ <MathExpression latex="x + y = 4" /> và <MathExpression latex="50x + 90y = 300" /> rồi kéo thanh trượt (bước 0,5 kg):
            </span>
            <span className="font-extrabold text-[#3D83D5]">Đặt đúng số kg để chốt giỏ hàng</span>
          </div>

          {/* Two Tactile Slider Rows */}
          <div className="space-y-2.5">
            {/* Fish Slider */}
            <div className="rounded-2xl border-2 border-[#3D83D5]/30 bg-white p-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2.5 sm:w-48 shrink-0">
                <FishSvg className="h-10 w-10 shrink-0" />
                <div>
                  <p className="font-display text-sm font-black text-[#183B63]">
                    Cá (<MathExpression latex="x" />)
                  </p>
                  <p className="text-xs font-bold text-[#3D83D5]">50.000đ/kg · {formatVnd(fishCost)}</p>
                </div>
              </div>

              <div className="flex-1 flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Giảm 0,5 kg cá"
                  disabled={fishHalfKg <= 0 || cartCompleted}
                  onClick={() => handleFishChange((fishHalfKg - 1) / 2)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#3D83D5]/40 bg-[#EEF5FD] text-[#183B63] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="slider-fish"
                  type="range"
                  min={0}
                  max={4}
                  step={0.5}
                  disabled={cartCompleted}
                  value={fishKg}
                  onChange={(e) => handleFishChange(Number(e.target.value))}
                  className="mf-slider w-full bg-[#DCEBFF]"
                />
                <button
                  type="button"
                  aria-label="Tăng 0,5 kg cá"
                  disabled={fishHalfKg >= 8 || cartCompleted}
                  onClick={() => handleFishChange((fishHalfKg + 1) / 2)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#3D83D5]/40 bg-[#EEF5FD] text-[#183B63] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="sm:w-24 rounded-xl border-2 border-[#3D83D5]/30 bg-[#F4F9FF] px-3 py-1.5 text-center font-display text-base font-black text-[#183B63] tabular-nums shrink-0">
                {formatKg(fishKg)}
              </div>
            </div>

            {/* Pork Slider */}
            <div className="rounded-2xl border-2 border-[#FF9C66]/45 bg-white p-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2.5 sm:w-48 shrink-0">
                <PorkSvg className="h-10 w-10 shrink-0" />
                <div>
                  <p className="font-display text-sm font-black text-[#183B63]">
                    Thịt lợn (<MathExpression latex="y" />)
                  </p>
                  <p className="text-xs font-bold text-[#D16834]">90.000đ/kg · {formatVnd(porkCost)}</p>
                </div>
              </div>

              <div className="flex-1 flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label="Giảm 0,5 kg thịt lợn"
                  disabled={porkHalfKg <= 0 || cartCompleted}
                  onClick={() => handlePorkChange((porkHalfKg - 1) / 2)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#FF9C66]/55 bg-[#FFF2E8] text-[#183B63] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="slider-pork"
                  type="range"
                  min={0}
                  max={4}
                  step={0.5}
                  disabled={cartCompleted}
                  value={porkKg}
                  onChange={(e) => handlePorkChange(Number(e.target.value))}
                  className="mf-slider w-full bg-[#FFE4D1]"
                />
                <button
                  type="button"
                  aria-label="Tăng 0,5 kg thịt lợn"
                  disabled={porkHalfKg >= 8 || cartCompleted}
                  onClick={() => handlePorkChange((porkHalfKg + 1) / 2)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#FF9C66]/55 bg-[#FFF2E8] text-[#183B63] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <div className="sm:w-24 rounded-xl border-2 border-[#FF9C66]/45 bg-[#FFF7F2] px-3 py-1.5 text-center font-display text-base font-black text-[#183B63] tabular-nums shrink-0">
                {formatKg(porkKg)}
              </div>
            </div>
          </div>

          {/* Bottom 3-Metric Readout Bar + Confirm Button */}
          <div className="grid gap-2.5 sm:grid-cols-12 items-center rounded-2xl border-2 border-[#FFD36A] bg-white p-3 shadow-sm">
            <div className="sm:col-span-3 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-[#3D83D5] shrink-0" />
              <div>
                <p className="text-[11px] font-bold text-[#26364A]/70">Tổng khối lượng:</p>
                <p className={`font-display text-base font-black tabular-nums ${weightOk ? "text-[#25A57A]" : "text-[#183B63]"}`}>
                  {formatKg(totalKg)} / 4 kg
                </p>
              </div>
            </div>

            <div className="sm:col-span-3">
              <p className="text-[11px] font-bold text-[#26364A]/70">Tổng tiền:</p>
              <p className={`font-display text-base font-black tabular-nums ${budgetOk ? "text-[#183B63]" : "text-[#E11D48]"}`}>
                {formatVnd(totalCost)}
              </p>
            </div>

            <div className="sm:col-span-3">
              <div
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold ${
                  !budgetOk
                    ? "bg-[#FFF1F2] text-[#E11D48]"
                    : totalCost === BUDGET_VND && weightOk
                    ? "bg-[#E7FAF2] text-[#115E44]"
                    : "bg-[#EEF5FD] text-[#183B63]"
                }`}
              >
                {budgetOk ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#25A57A] shrink-0" />
                    <span>
                      {remainingVnd === 0 ? "Vừa khít ngân sách!" : `Trong ngân sách (dư ${formatVnd(remainingVnd)})`}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 text-[#E11D48] shrink-0" />
                    <span>Vượt {formatVnd(Math.abs(remainingVnd))}</span>
                  </>
                )}
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                disabled={cartCompleted}
                onClick={handleCheckCart}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {cartCompleted ? "Đã chốt xong" : "Xác nhận"}
              </button>
            </div>
          </div>

          <FeedbackPanel status={feedback.status} message={feedback.message} />
        </div>
      )}
    </div>
  );
}
