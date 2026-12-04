import React, { useState } from "react";
import { Cpu, GripVertical, MonitorCheck, RotateCcw } from "lucide-react";
import { FishSvg, PorkSvg } from "../components/FoodIllustrations";
import { MathExpression } from "../components/MathExpression";
import { FeedbackPanel } from "../components/SharedModals";
import { checkEquationSystem, parseNumericInput } from "../services/validationService";
import { DadExpression } from "../types/game";

interface Mission2Props {
  onStepChange: (stepLabel: string, studentState: string) => void;
  onDadFeedback: (text: string, expr: DadExpression) => void;
  onWrongAttempt: () => void;
  onComplete: (wrongAttempts: number) => void;
  isAlreadyCompleted: boolean;
}

const TOKEN_CARDS = [
  { id: "t1", label: "2x + y", value: "2x + y" },
  { id: "t2", label: "x + 2y", value: "x + 2y" },
  { id: "t3", label: "190", value: "190" },
  { id: "t4", label: "230", value: "230" },
];

export function Mission2Cashier({
  onStepChange,
  onDadFeedback,
  onWrongAttempt,
  onComplete,
}: Mission2Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [posSlot1Left, setPosSlot1Left] = useState<string | null>(null);
  const [posSlot1Right, setPosSlot1Right] = useState<string | null>(null);
  const [posSlot2Left, setPosSlot2Left] = useState<string | null>(null);
  const [posSlot2Right, setPosSlot2Right] = useState<string | null>(null);
  const [selectedToken, setSelectedToken] = useState<string | null>(null);

  const [method, setMethod] = useState<"elimination" | "substitution">("elimination");
  const [intermediateCoeffY, setIntermediateCoeffY] = useState("");
  const [intermediateRight, setIntermediateRight] = useState("");

  const [inputX, setInputX] = useState("");
  const [inputY, setInputY] = useState("");
  const [posRestored, setPosRestored] = useState(false);

  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error" | "info";
    message: string;
  }>({ status: "idle", message: "" });

  const handleDragStart = (e: React.DragEvent, value: string) => {
    e.dataTransfer.setData("text/plain", value);
    setSelectedToken(value);
  };

  const handleDropTo = (slotSetter: (v: string) => void, e: React.DragEvent) => {
    e.preventDefault();
    const val = e.dataTransfer.getData("text/plain") || selectedToken;
    if (val) {
      slotSetter(val);
      setSelectedToken(null);
    }
  };

  const handleSlotClick = (
    currentVal: string | null,
    slotSetter: (v: string | null) => void
  ) => {
    if (selectedToken) {
      slotSetter(selectedToken);
      setSelectedToken(null);
    } else if (currentVal) {
      slotSetter(null);
    }
  };

  const handleVerifyStep1 = () => {
    if (!posSlot1Left || !posSlot1Right || !posSlot2Left || !posSlot2Right) {
      setFeedback({ status: "error", message: "Con hãy kéo thả đủ các thẻ vào cả 2 dòng phương trình nhé." });
      return;
    }

    const eq1 = `${posSlot1Left} = ${posSlot1Right}`;
    const eq2 = `${posSlot2Left} = ${posSlot2Right}`;

    const check = checkEquationSystem(
      eq1,
      eq2,
      { a: 2, b: 1, c: 190 },
      { a: 1, b: 2, c: 230 }
    );

    if (check.valid) {
      setFeedback({ status: "idle", message: "" });
      setStep(2);
      onStepChange("Bước 2/3: Biến đổi giải hệ", "Đã khôi phục đúng hệ phương trình");
      onDadFeedback("Chính xác! Con đã khôi phục dữ liệu hóa đơn rồi. Giờ chọn phương pháp giải nhé.", "encouraging");
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: "Thẻ biểu thức và tổng tiền chưa khớp với hai phiếu lưu! Con đối chiếu lại nhé.",
      });
      onDadFeedback("Con xem lại Phiếu A (2 kg cá + 1 kg thịt lợn) ứng với 190 hay 230 nhé!", "concerned");
    }
  };

  const handleVerifyStep2 = () => {
    const a = parseNumericInput(intermediateCoeffY);
    const b = parseNumericInput(intermediateRight);

    if (a === null || b === null) {
      setFeedback({ status: "error", message: "Con nhập đủ cả hệ số của y và vế phải nhé." });
      return;
    }

    if (a === 3 && b === 270) {
      setFeedback({ status: "idle", message: "" });
      setStep(3);
      onStepChange("Bước 3/3: Nhập đơn giá & Khởi động máy", "Đã giải được 3y = 270");
      onDadFeedback("Giỏi lắm! Từ 3y = 270 con tìm ngay được đơn giá thịt lợn và cá đấy.", "encouraging");
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message:
          method === "elimination"
            ? "Phép khử chưa đúng! Lấy (2x + 4y = 460) trừ (2x + y = 190): chú ý 4y - 1y và 460 - 190."
            : "Rút x = 230 - 2y thế vào (1): 2(230 - 2y) + y = 460 - 3y = 190, suy ra 3y = 460 - 190.",
      });
      onDadFeedback("Con tính lại chậm từng phép trừ 4y - y và 460 - 190 nhé!", "thinking");
    }
  };

  const handleVerifyFinal = () => {
    const xVal = parseNumericInput(inputX);
    const yVal = parseNumericInput(inputY);

    if (xVal === null || yVal === null) {
      setFeedback({ status: "error", message: "Con nhập đầy đủ giá 1 kg cá (x) và thịt lợn (y)." });
      return;
    }

    if (xVal === 50 && yVal === 90) {
      setPosRestored(true);
      setFeedback({
        status: "success",
        message: "Máy tính tiền đã hoạt động trở lại! Cá: 50.000đ/kg · Thịt lợn: 90.000đ/kg.",
      });
      onDadFeedback("Tuyệt vời! Máy tính tiền sáng xanh rồi! Cá 50.000đ/kg và thịt lợn 90.000đ/kg.", "celebrating");
      onComplete(wrongCount);
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: `Thử lại vào phương trình (1): 2·${xVal} + ${yVal} = ${2 * xVal + yVal} (cần 190). Con tính lại nhé!`,
      });
      onDadFeedback("Con chia 270 : 3 thật cẩn thận rồi thay vào tìm x nhé!", "concerned");
    }
  };

  return (
    <div className="flex flex-col gap-3 h-full min-h-0">
      {/* Compact Step Strip */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold shrink-0">
        {[
          { n: 1, t: "1. Kéo thả khôi phục hệ" },
          { n: 2, t: "2. Biến đổi tìm 3y = 270" },
          { n: 3, t: "3. Khởi động máy tính tiền" },
        ].map((s) => (
          <span
            key={s.n}
            className={`rounded-lg px-2.5 py-1 ${
              step === s.n
                ? "bg-[#25A57A] text-white shadow-xs"
                : step > s.n
                ? "bg-[#BCE9D9] text-[#183B63]"
                : "bg-white/80 text-[#26364A]/55 border border-[#183B63]/10"
            }`}
          >
            {s.t}
          </span>
        ))}
      </div>

      <div className="grid gap-3.5 lg:grid-cols-12 items-stretch flex-1 min-h-0">
        {/* Left Info Card: POS Status + Shuffled Data Cards */}
        <div className="lg:col-span-5 rounded-2xl border-2 border-[#25A57A]/25 bg-white/95 p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
          {/* Cash Register Electronic Monitor */}
          <div
            className={`rounded-xl border-2 p-3 transition-colors ${
              posRestored
                ? "border-[#25A57A] bg-[#E7FAF2] text-[#115E44]"
                : "border-[#FFD36A] bg-[#183B63] text-white"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {posRestored ? (
                  <MonitorCheck className="h-5 w-5 text-[#25A57A] shrink-0" />
                ) : (
                  <Cpu className="h-5 w-5 text-[#FFD36A] shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-bold opacity-80">MÁY TÍNH TIỀN #02</p>
                  <p className="font-display text-xs sm:text-sm font-black truncate">
                    {posRestored
                      ? "ĐÃ KHÔI PHỤC · 50k/90k"
                      : step === 1
                      ? "LỖI: XÁO TRỘN DỮ LIỆU"
                      : "CHỜ TÍNH ĐƠN GIÁ (x, y)"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <FishSvg className="h-7 w-7" />
                <PorkSvg className="h-7 w-7" />
              </div>
            </div>
          </div>

          {/* Shuffled Data Cards matching Mockup */}
          <div className="space-y-2 flex-1 flex flex-col justify-center">
            <p className="text-xs font-extrabold text-[#183B63]">
              Dữ kiện bị xáo trộn (đơn vị: nghìn đồng):
            </p>
            <div className="rounded-xl border-2 border-[#FFD36A] bg-[#FFFDF6] p-2.5 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase text-[#25A57A]">Phiếu A</span>
                <p className="text-xs sm:text-sm font-black text-[#183B63]">
                  2 kg cá + 1 kg thịt lợn
                </p>
              </div>
              <span className="rounded-lg bg-[#FFF0DB] px-2.5 py-1 text-xs sm:text-sm font-black text-[#D16834] tabular-nums shrink-0">
                190.000đ
              </span>
            </div>

            <div className="rounded-xl border-2 border-[#FFD36A] bg-[#FFFDF6] p-2.5 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase text-[#25A57A]">Phiếu B</span>
                <p className="text-xs sm:text-sm font-black text-[#183B63]">
                  1 kg cá + 2 kg thịt lợn
                </p>
              </div>
              <span className="rounded-lg bg-[#FFF0DB] px-2.5 py-1 text-xs sm:text-sm font-black text-[#D16834] tabular-nums shrink-0">
                230.000đ
              </span>
            </div>
          </div>
        </div>

        {/* Right Action Area: Single Step at a Time */}
        <div className="lg:col-span-7 rounded-2xl border-2 border-[#3D83D5]/20 bg-white/95 p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
          {step === 1 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#25A57A]">Bước 1 / 3</p>
                  <h3 className="font-display text-lg font-black text-[#183B63]">
                    Kéo thả thẻ lập lại hệ phương trình
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPosSlot1Left(null);
                    setPosSlot1Right(null);
                    setPosSlot2Left(null);
                    setPosSlot2Right(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3D83D5] cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Xếp lại
                </button>
              </div>

              <p className="text-xs text-[#26364A]/80">
                Đặt <MathExpression latex="x" /> là giá 1 kg cá, <MathExpression latex="y" /> là giá 1 kg thịt lợn. Kéo thả hoặc chạm thẻ rồi chạm vào ô:
              </p>

              <div className="grid grid-cols-4 gap-1.5">
                {TOKEN_CARDS.map((tok) => {
                  const isSelected = selectedToken === tok.value;
                  return (
                    <button
                      key={tok.id}
                      type="button"
                      draggable
                      onDragStart={(e) => handleDragStart(e, tok.value)}
                      onClick={() => setSelectedToken(isSelected ? null : tok.value)}
                      className={`flex items-center justify-center gap-1 rounded-xl border-2 px-2 py-2 text-xs sm:text-sm font-black cursor-grab ${
                        isSelected
                          ? "border-[#25A57A] bg-[#25A57A] text-white"
                          : "border-[#3D83D5]/30 bg-[#EEF5FD] text-[#183B63]"
                      }`}
                    >
                      <GripVertical className="h-3 w-3 opacity-50 shrink-0" />
                      <MathExpression latex={tok.label} />
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 rounded-xl bg-[#FFF9EF] p-3 border border-[#183B63]/12">
                {[
                  { label: "PT (1):", left: posSlot1Left, setLeft: setPosSlot1Left, right: posSlot1Right, setRight: setPosSlot1Right },
                  { label: "PT (2):", left: posSlot2Left, setLeft: setPosSlot2Left, right: posSlot2Right, setRight: setPosSlot2Right },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-2">
                    <span className="w-14 text-xs font-black text-[#183B63] shrink-0">{row.label}</span>
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropTo(row.setLeft, e)}
                      onClick={() => handleSlotClick(row.left, row.setLeft)}
                      className={`flex-1 h-9 flex items-center justify-center rounded-xl border-2 px-2.5 text-xs sm:text-sm font-black cursor-pointer ${
                        row.left
                          ? "border-[#25A57A] bg-white text-[#183B63]"
                          : "border-dashed border-[#3D83D5]/45 bg-white/75 text-[#3D83D5]/65"
                      }`}
                    >
                      {row.left ? <MathExpression latex={row.left} /> : "Thả biểu thức"}
                    </div>
                    <span className="font-black text-[#183B63]">=</span>
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDropTo(row.setRight, e)}
                      onClick={() => handleSlotClick(row.right, row.setRight)}
                      className={`w-24 h-9 flex items-center justify-center rounded-xl border-2 px-2.5 text-xs sm:text-sm font-black cursor-pointer ${
                        row.right
                          ? "border-[#25A57A] bg-white text-[#183B63]"
                          : "border-dashed border-[#3D83D5]/45 bg-white/75 text-[#3D83D5]/65"
                      }`}
                    >
                      {row.right ? <MathExpression latex={row.right} /> : "Tổng tiền"}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleVerifyStep1}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Xác nhận hệ phương trình
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#25A57A]">Bước 2 / 3</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Chọn phương pháp và biến đổi giải hệ
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMethod("elimination")}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                      method === "elimination"
                        ? "border-[#25A57A] bg-[#25A57A] text-white"
                        : "border-[#183B63]/15 bg-white text-[#183B63]"
                    }`}
                  >
                    Cộng đại số
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod("substitution")}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                      method === "substitution"
                        ? "border-[#25A57A] bg-[#25A57A] text-white"
                        : "border-[#183B63]/15 bg-white text-[#183B63]"
                    }`}
                  >
                    Phương pháp thế
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-[#FFF9EF] p-3 border border-[#183B63]/12 space-y-2 text-xs sm:text-sm text-[#183B63]">
                {method === "elimination" ? (
                  <>
                    <p className="font-bold">
                      Nhân phương trình (2) với 2 được <MathExpression latex="2x + 4y = 460" />.
                    </p>
                    <p className="font-bold">
                      Lấy phương trình này trừ đi <MathExpression latex="2x + y = 190" /> ta được:
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold">
                      Rút <MathExpression latex="x = 230 - 2y" /> từ phương trình (2).
                    </p>
                    <p className="font-bold">
                      Thế vào (1): <MathExpression latex="2(230 - 2y) + y = 190 \Rightarrow 460 - 190 =" />
                    </p>
                  </>
                )}
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={intermediateCoeffY}
                    onChange={(e) => setIntermediateCoeffY(e.target.value)}
                    placeholder="?"
                    aria-label="Hệ số của y"
                    className="w-20 rounded-xl border-2 border-[#25A57A]/45 bg-white py-1.5 text-center font-black tabular-nums focus:outline-none"
                  />
                  <span className="font-black">
                    <MathExpression latex="y =" />
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={intermediateRight}
                    onChange={(e) => setIntermediateRight(e.target.value)}
                    placeholder="?"
                    aria-label="Giá trị vế phải"
                    className="w-24 rounded-xl border-2 border-[#25A57A]/45 bg-white py-1.5 text-center font-black tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleVerifyStep2}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Kiểm tra bước biến đổi
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#25A57A]">Bước 3 / 3</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Nhập đơn giá để khôi phục máy tính tiền
                </h3>
                <p className="text-xs text-[#26364A]/80 mt-0.5">
                  Từ <MathExpression latex="3y = 270" /> và <MathExpression latex="2x + y = 190" />, tìm giá 1 kg mỗi loại (nghìn đồng):
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    Giá 1 kg cá (<MathExpression latex="x" />):
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={posRestored}
                    value={inputX}
                    onChange={(e) => setInputX(e.target.value)}
                    placeholder="Nhập x..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-base font-black text-[#183B63] tabular-nums focus:border-[#25A57A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                    Giá 1 kg thịt lợn (<MathExpression latex="y" />):
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={posRestored}
                    value={inputY}
                    onChange={(e) => setInputY(e.target.value)}
                    placeholder="Nhập y..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 text-base font-black text-[#183B63] tabular-nums focus:border-[#25A57A] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={posRestored}
                onClick={handleVerifyFinal}
                className="mf-btn-gold w-full rounded-xl py-2.5 text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {posRestored ? "Máy tính tiền đã khôi phục" : "Khởi động lại máy tính tiền"}
              </button>
            </div>
          )}

          <FeedbackPanel status={feedback.status} message={feedback.message} />
        </div>
      </div>
    </div>
  );
}
