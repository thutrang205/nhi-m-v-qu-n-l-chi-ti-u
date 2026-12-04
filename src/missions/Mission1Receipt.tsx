import { useState } from "react";
import { ArrowRight, Check, CheckCircle2, RotateCcw, Search, ShoppingCart } from "lucide-react";
import { ChickenSvg, VeggieSvg } from "../components/FoodIllustrations";
import { MathExpression } from "../components/MathExpression";
import { FeedbackPanel } from "../components/SharedModals";
import { checkEquationSystem, parseNumericInput } from "../services/validationService";
import { DadExpression } from "../types/game";

interface Mission1Props {
  onStepChange: (stepLabel: string, studentState: string) => void;
  onDadFeedback: (text: string, expr: DadExpression) => void;
  onWrongAttempt: () => void;
  onComplete: (wrongAttempts: number) => void;
  isAlreadyCompleted: boolean;
}

const TERM_BANK = [
  { id: "2x", label: "2x", value: "2x" },
  { id: "3y", label: "3y", value: "3y" },
  { id: "3x", label: "3x", value: "3x" },
  { id: "2y", label: "2y", value: "2y" },
  { id: "210", label: "210", value: "210" },
  { id: "240", label: "240", value: "240" },
];

export function Mission1Receipt({
  onStepChange,
  onDadFeedback,
  onWrongAttempt,
  onComplete,
}: Mission1Props) {
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);
  const [magnifierActive, setMagnifierActive] = useState(false);
  const [foundClues, setFoundClues] = useState<string[]>([]);
  const [xMeaning, setXMeaning] = useState<string>("");
  const [yMeaning, setYMeaning] = useState<string>("");

  const [slots, setSlots] = useState<Record<string, string | null>>({
    eq1A: null,
    eq1B: null,
    eq1C: null,
    eq2A: null,
    eq2B: null,
    eq2C: null,
  });
  const [activeSlot, setActiveSlot] = useState<string>("eq1A");

  const [solX, setSolX] = useState("");
  const [solY, setSolY] = useState("");
  const [sealed, setSealed] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error" | "info";
    message: string;
  }>({ status: "idle", message: "" });

  const clues = [
    { id: "r1_chicken", receipt: 1, label: "2 kg thịt gà" },
    { id: "r1_veggie", receipt: 1, label: "3 kg rau củ" },
    { id: "r1_total", receipt: 1, label: "Tổng cộng: 210.000đ" },
    { id: "r2_chicken", receipt: 2, label: "3 kg thịt gà" },
    { id: "r2_veggie", receipt: 2, label: "2 kg rau củ" },
    { id: "r2_total", receipt: 2, label: "Tổng cộng: 240.000đ" },
  ];

  const toggleClue = (clueId: string) => {
    if (foundClues.includes(clueId)) return;
    const next = [...foundClues, clueId];
    setFoundClues(next);
    onStepChange("Bước 1/4: Thu thập manh mối", `Đã đánh dấu ${next.length}/6 dữ kiện`);
    if (next.length === 6) {
      setFeedback({
        status: "success",
        message: "Tuyệt vời! Con đã thu thập đủ 6 manh mối từ cả hai hóa đơn.",
      });
      onDadFeedback("Giỏi lắm! Con đã tìm được tất cả manh mối quan trọng rồi.", "encouraging");
    }
  };

  const handleProceedToPhase2 = () => {
    setFeedback({ status: "idle", message: "" });
    setPhase(2);
    onStepChange("Bước 2/4: Chọn đại lượng chưa biết", "Đang xác định ẩn x và y");
    onDadFeedback("Con chọn xem ẩn x và y biểu diễn cho đại lượng chưa biết nào nhé!", "explaining");
  };

  const handleCheckVariables = () => {
    if (!xMeaning || !yMeaning) {
      setFeedback({ status: "error", message: "Con hãy chọn ý nghĩa cho cả ẩn x và ẩn y nhé." });
      return;
    }
    if (xMeaning === "chicken_price" && yMeaning === "veggie_price") {
      onDadFeedback(
        "Chính xác! Bây giờ chúng ta ghép các manh mối thành hai phương trình nhé.",
        "encouraging"
      );
      onStepChange("Bước 3/4: Ghép thẻ lập hệ phương trình", "Đã đặt ẩn đúng");
      setPhase(3);
      setFeedback({ status: "idle", message: "" });
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: "Chưa đúng rồi! Số kg và tổng tiền đều đã biết, điều còn thiếu là giá tiền 1 kg mỗi loại.",
      });
      onDadFeedback("Số kilôgam có sẵn rồi, đại lượng nào đang bị ẩn trên hóa đơn nhỉ?", "thinking");
    }
  };

  const assignTileToSlot = (value: string) => {
    const updated = { ...slots };
    for (const key of Object.keys(updated)) {
      if (updated[key] === value) updated[key] = null;
    }
    updated[activeSlot] = value;
    setSlots(updated);

    const order = ["eq1A", "eq1B", "eq1C", "eq2A", "eq2B", "eq2C"];
    const nextEmpty = order.find((k) => !updated[k]);
    if (nextEmpty) setActiveSlot(nextEmpty);
  };

  const handleCheckEquations = () => {
    if (!slots.eq1A || !slots.eq1B || !slots.eq1C || !slots.eq2A || !slots.eq2B || !slots.eq2C) {
      setFeedback({ status: "error", message: "Con hãy ghép đủ 6 ô trống của hai phương trình nhé." });
      return;
    }

    const eq1Str = `${slots.eq1A} + ${slots.eq1B} = ${slots.eq1C}`;
    const eq2Str = `${slots.eq2A} + ${slots.eq2B} = ${slots.eq2C}`;

    const res = checkEquationSystem(
      eq1Str,
      eq2Str,
      { a: 2, b: 3, c: 210 },
      { a: 3, b: 2, c: 240 }
    );

    if (res.valid) {
      onDadFeedback("Tuyệt vời! Bây giờ con giải hệ phương trình vừa lập để tìm giá từng món nhé.", "encouraging");
      onStepChange("Bước 4/4: Giải hệ tìm đơn giá", "Đã lập đúng hệ phương trình");
      setPhase(4);
      setFeedback({ status: "idle", message: "" });
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message:
          "Số kilôgam thịt gà (x) hoặc rau củ (y) ở một trong hai hóa đơn chưa đúng vị trí. Con đối chiếu lại nhé!",
      });
      onDadFeedback("Con xem lại Hóa đơn 1 và Hóa đơn 2 xem số kg nào gắn với tổng tiền nào nhé!", "concerned");
    }
  };

  const handleCheckSolution = () => {
    const xVal = parseNumericInput(solX);
    const yVal = parseNumericInput(solY);

    if (xVal === null || yVal === null) {
      setFeedback({ status: "error", message: "Con nhập số hợp lệ theo đơn vị nghìn đồng cho cả x và y nhé." });
      return;
    }

    if (xVal === 60 && yVal === 30) {
      setSealed(true);
      setFeedback({
        status: "success",
        message: "Chính xác! Thịt gà 60.000đ/kg và rau củ 30.000đ/kg. Hai hóa đơn đã hoàn chỉnh!",
      });
      onDadFeedback("Tuyệt vời! Chúng ta đã giải quyết xong thử thách đầu tiên rồi!", "celebrating");
      onComplete(wrongCount);
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: `Thử lại với x = ${xVal}, y = ${yVal}: 2x + 3y = ${2 * xVal + 3 * yVal} (cần 210). Con kiểm tra lại phép tính nhé!`,
      });
      onDadFeedback("Mẹo nhỏ: cộng hai phương trình lại sẽ được 5x + 5y = 450, suy ra x + y = 90 đấy!", "thinking");
    }
  };

  const usedTiles = new Set(Object.values(slots).filter(Boolean));

  return (
    <div className="flex flex-col gap-3 h-full min-h-0">
      {/* Compact Step Strip + Magnifier Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
          {[
            { n: 1, t: "1. Thu thập manh mối" },
            { n: 2, t: "2. Chọn ẩn" },
            { n: 3, t: "3. Lập PT" },
            { n: 4, t: "4. Giải hệ" },
          ].map((s) => (
            <span
              key={s.n}
              className={`rounded-lg px-2.5 py-1 ${
                phase === s.n
                  ? "bg-[#3D83D5] text-white shadow-xs"
                  : phase > s.n
                  ? "bg-[#BCE9D9] text-[#183B63]"
                  : "bg-white/80 text-[#26364A]/55 border border-[#183B63]/10"
              }`}
            >
              {s.t}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMagnifierActive((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-extrabold cursor-pointer ${
            magnifierActive
              ? "border-[#D49A2A] bg-[#FFD36A] text-[#183B63]"
              : "border-[#183B63]/15 bg-white text-[#183B63]"
          }`}
        >
          <Search className="h-3.5 w-3.5" />
          <span>{magnifierActive ? "Đang phóng to" : "Soi kính lúp"}</span>
        </button>
      </div>

      {/* Main Workspace: Clipboard Receipts Left | Single Active Step Right */}
      <div className="grid gap-3.5 lg:grid-cols-12 items-stretch flex-1 min-h-0">
        {/* Clipboard with 2 Paper Receipts */}
        <div className="lg:col-span-7 rounded-2xl border-2 border-[#A6713B]/45 bg-gradient-to-b from-[#DFAB73] to-[#C88E53] p-3 shadow-inner flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between rounded-xl bg-white/90 px-3 py-1.5 text-xs font-extrabold text-[#183B63]">
            <span>Thực phẩm trên bàn:</span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <ChickenSvg className="h-5 w-5" /> Thịt gà
              </span>
              <span className="inline-flex items-center gap-1">
                <VeggieSvg className="h-5 w-5" /> Rau củ
              </span>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 flex-1">
            {[1, 2].map((rNum) => {
              const rClues = clues.filter((c) => c.receipt === rNum);
              return (
                <div
                  key={rNum}
                  className={`rounded-xl border-2 bg-[#FFFDF8] p-3 shadow-md flex flex-col justify-between transition-transform ${
                    magnifierActive ? "scale-[1.02] border-[#3D83D5]" : "border-[#E8DFCE]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-dashed border-[#183B63]/20 pb-1.5">
                      <h3 className="font-display text-base font-black text-[#183B63]">
                        HÓA ĐƠN {rNum}
                      </h3>
                      <span
                        className={`text-[11px] font-black ${
                          sealed ? "text-[#25A57A]" : "text-[#3D83D5]"
                        }`}
                      >
                        {sealed
                          ? "ĐỦ DỮ LIỆU"
                          : `${rClues.filter((c) => foundClues.includes(c.id)).length}/3`}
                      </span>
                    </div>

                    <div className="mt-2 space-y-1.5">
                      {rClues.map((clue) => {
                        const picked = foundClues.includes(clue.id);
                        return (
                          <button
                            key={clue.id}
                            type="button"
                            disabled={phase > 1 && picked}
                            onClick={() => toggleClue(clue.id)}
                            className={`w-full flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-xs font-extrabold transition-colors ${
                              picked
                                ? "border-[#25A57A] bg-[#E7FAF2] text-[#115E44]"
                                : "border-[#FFD36A] bg-[#FFF9EF] text-[#183B63] hover:bg-[#FFE9B3] cursor-pointer"
                            }`}
                          >
                            <span>{clue.label}</span>
                            {picked ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-[#25A57A] shrink-0" />
                            ) : (
                              <span className="text-[10px] font-bold text-[#D16834]">Chọn</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-dashed border-[#183B63]/15 flex items-center justify-between text-[11px] font-bold text-[#183B63]">
                    <span>{sealed ? "Gà 60k · Rau 30k" : "Đơn giá: chưa biết"}</span>
                    <ShoppingCart className="h-4 w-4 text-[#3D83D5]" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Focused Single Active Step */}
        <div className="lg:col-span-5 rounded-2xl border-2 border-[#3D83D5]/20 bg-white/95 p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
          {phase === 1 && (
            <div className="space-y-2.5">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#3D83D5]">Bước 1 / 4</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Thu thập đủ manh mối trên 2 hóa đơn
                </h3>
                <p className="text-xs text-[#26364A]/80 mt-0.5 leading-relaxed">
                  Nhấn vào <strong>6 dòng dữ kiện</strong> trên hai hóa đơn bên trái để ghi nhận thông tin.
                </p>
              </div>

              <div className="rounded-xl bg-[#EEF5FD]/75 border border-[#3D83D5]/20 p-2.5 space-y-1.5">
                <p className="text-xs font-extrabold text-[#183B63]">
                  Đã ghi nhận ({foundClues.length}/6):
                </p>
                <div className="flex flex-wrap gap-1">
                  {foundClues.length === 0 ? (
                    <span className="text-xs italic text-[#26364A]/50">
                      Chạm từng dòng trên hóa đơn...
                    </span>
                  ) : (
                    foundClues.map((cid) => {
                      const c = clues.find((x) => x.id === cid);
                      return (
                        <span
                          key={cid}
                          className="inline-flex items-center gap-1 rounded-md bg-white border border-[#25A57A]/40 px-2 py-0.5 text-[11px] font-bold text-[#183B63]"
                        >
                          <Check className="h-3 w-3 text-[#25A57A]" />
                          HĐ{c?.receipt}: {c?.label}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              {foundClues.length === 6 && (
                <button
                  type="button"
                  onClick={handleProceedToPhase2}
                  className="mf-btn-primary w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-black cursor-pointer"
                >
                  <span>Sang bước 2: Chọn ẩn</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {phase === 2 && (
            <div className="space-y-2.5">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#3D83D5]">Bước 2 / 4</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Chọn hai đại lượng chưa biết
                </h3>
                <p className="text-[11px] text-[#26364A]/75">
                  Đơn vị tiền: <strong>nghìn đồng</strong> (210.000đ = 210).
                </p>
              </div>

              <div className="space-y-2">
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-[#183B63]">
                    Gọi <MathExpression latex="x" /> là:
                  </p>
                  {[
                    { val: "chicken_price", label: "Giá 1 kg thịt gà (nghìn đồng)" },
                    { val: "chicken_kg", label: "Số kilôgam thịt gà" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setXMeaning(opt.val)}
                      className={`w-full rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold cursor-pointer ${
                        xMeaning === opt.val
                          ? "border-[#3D83D5] bg-[#EEF5FD] text-[#183B63]"
                          : "border-[#183B63]/12 bg-white text-[#26364A]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-[#183B63]">
                    Gọi <MathExpression latex="y" /> là:
                  </p>
                  {[
                    { val: "veggie_kg", label: "Số kilôgam rau củ" },
                    { val: "veggie_price", label: "Giá 1 kg rau củ (nghìn đồng)" },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setYMeaning(opt.val)}
                      className={`w-full rounded-xl border-2 px-3 py-1.5 text-left text-xs font-bold cursor-pointer ${
                        yMeaning === opt.val
                          ? "border-[#3D83D5] bg-[#EEF5FD] text-[#183B63]"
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
                onClick={handleCheckVariables}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Kiểm tra cách đặt ẩn
              </button>
            </div>
          )}

          {phase === 3 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#3D83D5]">Bước 3 / 4</p>
                  <h3 className="font-display text-lg font-black text-[#183B63]">
                    Ghép thẻ lập hệ phương trình
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSlots({ eq1A: null, eq1B: null, eq1C: null, eq2A: null, eq2B: null, eq2C: null });
                    setActiveSlot("eq1A");
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#3D83D5] hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" /> Xếp lại
                </button>
              </div>

              <div className="space-y-2 rounded-xl bg-[#FFF9EF] p-2.5 border border-[#183B63]/12">
                {[
                  { label: "HĐ 1:", keys: ["eq1A", "eq1B", "eq1C"] },
                  { label: "HĐ 2:", keys: ["eq2A", "eq2B", "eq2C"] },
                ].map((row) => (
                  <div key={row.label} className="flex items-center gap-1.5">
                    <span className="w-10 text-xs font-black text-[#183B63] shrink-0">{row.label}</span>
                    {[0, 1, 2].map((idx) => {
                      const k = row.keys[idx];
                      const val = slots[k];
                      const isActive = activeSlot === k;
                      return (
                        <div key={k} className="flex items-center gap-1">
                          {idx === 1 && <span className="font-black text-xs text-[#183B63]">+</span>}
                          {idx === 2 && <span className="font-black text-xs text-[#183B63]">=</span>}
                          <button
                            type="button"
                            onClick={() =>
                              val
                                ? setSlots((prev) => ({ ...prev, [k]: null }))
                                : setActiveSlot(k)
                            }
                            className={`min-w-[46px] h-9 rounded-lg border-2 px-2 text-xs font-black cursor-pointer tabular-nums ${
                              val
                                ? "border-[#3D83D5] bg-white text-[#183B63]"
                                : isActive
                                ? "border-[#FF9C66] bg-[#FFF2E8] text-[#D16834]"
                                : "border-dashed border-[#183B63]/25 bg-white/70 text-[#26364A]/40"
                            }`}
                          >
                            {val ? <MathExpression latex={val} /> : "?"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {TERM_BANK.map((tile) => {
                  const isUsed = usedTiles.has(tile.value);
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      disabled={isUsed}
                      onClick={() => assignTileToSlot(tile.value)}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs font-black cursor-pointer ${
                        isUsed
                          ? "border-[#183B63]/10 bg-[#E2E8F0] text-[#64748B] cursor-not-allowed"
                          : "border-[#FFD36A] bg-white text-[#183B63] hover:bg-[#FFD36A]/35"
                      }`}
                    >
                      <MathExpression latex={tile.label} />
                    </button>
                  );
                })}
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

          {phase === 4 && (
            <div className="space-y-2.5">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#25A57A]">Bước 4 / 4</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Tìm đơn giá thịt gà và rau củ
                </h3>
                <div className="mt-1.5 rounded-xl bg-[#EEF5FD] px-3 py-2 text-xs font-bold text-[#183B63]">
                  <MathExpression latex="\begin{cases} 2x + 3y = 210 \\ 3x + 2y = 240 \end{cases}" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-[#183B63] mb-1">
                    Giá 1 kg gà (<MathExpression latex="x" />):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    disabled={sealed}
                    value={solX}
                    onChange={(e) => setSolX(e.target.value)}
                    placeholder="Nghìn đồng..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-2.5 py-2 text-sm font-black text-[#183B63] tabular-nums focus:border-[#3D83D5] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#183B63] mb-1">
                    Giá 1 kg rau (<MathExpression latex="y" />):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    disabled={sealed}
                    value={solY}
                    onChange={(e) => setSolY(e.target.value)}
                    placeholder="Nghìn đồng..."
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-2.5 py-2 text-sm font-black text-[#183B63] tabular-nums focus:border-[#3D83D5] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={sealed}
                onClick={handleCheckSolution}
                className="mf-btn-gold w-full rounded-xl py-2.5 text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {sealed ? "Đã hoàn chỉnh hóa đơn" : "Kiểm tra & Hoàn tất"}
              </button>
            </div>
          )}

          <FeedbackPanel status={feedback.status} message={feedback.message} />
        </div>
      </div>
    </div>
  );
}
