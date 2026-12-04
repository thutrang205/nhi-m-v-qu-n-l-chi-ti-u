import { useState } from "react";
import { CheckCircle2, ClipboardCheck, Search } from "lucide-react";
import { MathExpression } from "../components/MathExpression";
import { FeedbackPanel } from "../components/SharedModals";
import { parseNumericInput } from "../services/validationService";
import { DadExpression } from "../types/game";

interface Mission3Props {
  onStepChange: (stepLabel: string, studentState: string) => void;
  onDadFeedback: (text: string, expr: DadExpression) => void;
  onWrongAttempt: () => void;
  onComplete: (wrongAttempts: number) => void;
  isAlreadyCompleted: boolean;
}

const NOTEBOOK_LINES = [
  { stepNum: 1, label: "1) Nhân phương trình thứ hai với 2:", latex: "2x + 4y = 460" },
  { stepNum: 2, label: "2) Trừ phương trình thứ nhất để khử x:", latex: "(2x + 4y) - (2x + y) = 460 - 190" },
  { stepNum: 3, label: "3) Thu gọn hai vế:", latex: "3y = 270" },
  { stepNum: 4, label: "4) Tìm giá trị ẩn y:", latex: "y = 270 : 3 = 80" },
];

const ERROR_TYPES = [
  { id: "arithmetic", label: "Sai phép tính" },
  { id: "sign", label: "Sai dấu" },
  { id: "transform", label: "Sai phép biến đổi" },
  { id: "substitution", label: "Sai cách thay thế" },
];

export function Mission3ErrorDetective({
  onStepChange,
  onDadFeedback,
  onWrongAttempt,
  onComplete,
}: Mission3Props) {
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [flaggedStep, setFlaggedStep] = useState<number | null>(null);
  const [errorType, setErrorType] = useState<string>("");

  const [fixedY, setFixedY] = useState("");
  const [fixedX, setFixedX] = useState("");
  const [verifyEq1, setVerifyEq1] = useState("");
  const [verifyEq2, setVerifyEq2] = useState("");
  const [auditComplete, setAuditComplete] = useState(false);

  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error" | "info";
    message: string;
  }>({ status: "idle", message: "" });

  const handleSelectNotebookLine = (stepNum: number) => {
    if (stage > 1) return;
    setFlaggedStep(stepNum);
    onStepChange("Bước 1/3: Khoanh vùng bước sai", `Đang kiểm tra Bước ${stepNum}`);

    if (stepNum !== 4) {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: `Bước ${stepNum} thực hiện đúng rồi! Con kiểm tra lại từng phép tính ở các dòng còn lại nhé.`,
      });
      onDadFeedback("Con thử kiểm tra lại phép tính số học ở cuối trang sổ xem sao!", "thinking");
    } else {
      setFeedback({
        status: "success",
        message: "Chính xác! Con đã phát hiện dấu hiệu bất thường ở Bước 4.",
      });
      onDadFeedback("Giỏi lắm! Con đã khoanh trúng dòng có lỗi rồi. Hãy phân loại lỗi nhé.", "encouraging");
      setStage(2);
      onStepChange("Bước 2/3: Phân loại nguyên nhân lỗi", "Đã phát hiện Bước 4 sai");
    }
  };

  const handleConfirmErrorType = () => {
    if (!errorType) {
      setFeedback({ status: "error", message: "Con hãy chọn một phân loại lỗi nhé." });
      return;
    }
    if (errorType === "arithmetic") {
      setStage(3);
      setFeedback({ status: "idle", message: "" });
      onStepChange("Bước 3/3: Sửa lại kết quả & kiểm chứng", "Đã xác định lỗi sai phép tính");
      onDadFeedback("Chính xác! Đôi khi chỉ một phép chia sai cũng làm lệch cả bài. Con sửa lại nhé!", "encouraging");
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: "Chưa đúng loại lỗi! Con nhìn kỹ phép tính 270 : 3 = 80 xem lỗi thuộc nhóm nào nhé.",
      });
      onDadFeedback("Phép biến đổi khử x đều ổn cả, chỉ có phép chia cuối cùng chưa đúng thôi con!", "concerned");
    }
  };

  const handleVerifyCorrection = () => {
    const yVal = parseNumericInput(fixedY);
    const xVal = parseNumericInput(fixedX);
    const v1 = parseNumericInput(verifyEq1);
    const v2 = parseNumericInput(verifyEq2);

    if (yVal === null || xVal === null || v1 === null || v2 === null) {
      setFeedback({ status: "error", message: "Con hãy điền đầy đủ y, x sau khi sửa và hai giá trị kiểm chứng nhé." });
      return;
    }

    if (yVal === 90 && xVal === 50 && v1 === 190 && v2 === 230) {
      setAuditComplete(true);
      setFeedback({
        status: "success",
        message: "Kiểm định hoàn hảo! Kết quả đúng y = 90, x = 50 thỏa mãn cả hai phương trình ban đầu.",
      });
      onDadFeedback("Tuyệt vời! Sổ ghi chép của Bố đã sạch bóng lỗi sai rồi!", "celebrating");
      onComplete(wrongCount);
    } else {
      setWrongCount((w) => w + 1);
      onWrongAttempt();
      setFeedback({
        status: "error",
        message: "Con tính lại 270 : 3, rồi thay y vào 2x + y = 190 để tìm x và thử lại cả hai phương trình nhé.",
      });
      onDadFeedback("Con nhẩm lại phép chia 270 : 3 một lần nữa thật kỹ nhé!", "thinking");
    }
  };

  return (
    <div className="flex flex-col gap-3 h-full min-h-0">
      {/* Compact Step Strip */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold shrink-0">
        {[
          { n: 1, t: "1. Chỉ ra dòng sai" },
          { n: 2, t: "2. Giải thích lỗi" },
          { n: 3, t: "3. Sửa lại & Kiểm chứng" },
        ].map((s) => (
          <span
            key={s.n}
            className={`rounded-lg px-2.5 py-1 ${
              stage === s.n
                ? "bg-[#7C5CE6] text-white shadow-xs"
                : stage > s.n
                ? "bg-[#BCE9D9] text-[#183B63]"
                : "bg-white/80 text-[#26364A]/55 border border-[#183B63]/10"
            }`}
          >
            {s.t}
          </span>
        ))}
      </div>

      <div className="grid gap-3.5 lg:grid-cols-12 items-stretch flex-1 min-h-0">
        {/* Spiral Notebook Sheet */}
        <div className="lg:col-span-7 notebook-paper rounded-2xl border-2 border-[#183B63]/20 p-4 pl-13 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 border-b border-[#183B63]/15 pb-2 mb-2">
            <div>
              <p className="text-[11px] font-extrabold text-[#7C5CE6]">SỔ GHI CHÉP CỦA BỐ</p>
              <h3 className="font-display text-sm sm:text-base font-black text-[#183B63]">
                Hệ PT: <MathExpression latex="2x + y = 190 \text{ và } x + 2y = 230" />
              </h3>
            </div>
            {auditComplete && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-[#25A57A] px-2 py-0.5 text-[11px] font-black text-white shrink-0">
                <CheckCircle2 className="h-3.5 w-3.5" /> ĐÃ SỬA
              </span>
            )}
          </div>

          <div className="space-y-1.5 flex-1 flex flex-col justify-center">
            {NOTEBOOK_LINES.map((line) => {
              const isFlagged = flaggedStep === line.stepNum;
              const isFault = isFlagged && line.stepNum === 4;
              const isFixed = line.stepNum === 4 && auditComplete;
              return (
                <button
                  key={line.stepNum}
                  type="button"
                  disabled={stage > 1}
                  onClick={() => handleSelectNotebookLine(line.stepNum)}
                  className={`w-full rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                    isFixed
                      ? "border-[#25A57A] bg-[#E7FAF2]"
                      : isFault
                      ? "border-[#E11D48] bg-[#FFF1F2]"
                      : isFlagged
                      ? "border-[#FF9C66] bg-[#FFF5EB]"
                      : "border-transparent bg-white/85 hover:border-[#7C5CE6]/55 cursor-pointer"
                  }`}
                >
                  <p className="text-[11px] font-bold text-[#26364A]/75">{line.label}</p>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="text-sm sm:text-base font-black text-[#183B63]">
                      {isFixed ? (
                        <MathExpression latex="y = 270 : 3 = 90" />
                      ) : (
                        <MathExpression latex={line.latex} />
                      )}
                    </span>
                    {isFault && !auditComplete && (
                      <span className="rounded-full border border-[#E11D48] px-2 py-0.5 text-[10px] font-black text-[#E11D48]">
                        Bước sai ✕
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Single Action Stage */}
        <div className="lg:col-span-5 rounded-2xl border-2 border-[#7C5CE6]/20 bg-white/95 p-3.5 shadow-sm flex flex-col justify-between gap-2.5">
          {stage === 1 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Search className="h-5 w-5 text-[#7C5CE6]" />
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#7C5CE6]">Bước 1 / 3</p>
                  <h3 className="font-display text-lg font-black text-[#183B63]">
                    Chỉ ra dòng bị sai
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#26364A]/85 leading-relaxed">
                Con hãy rà soát từng bước trong trang sổ bên trái và <strong>bấm trực tiếp vào dòng chứa lỗi sai</strong>.
              </p>
              <div className="rounded-xl bg-[#F5F2FF] border border-[#7C5CE6]/20 p-3 text-xs font-bold text-[#183B63] space-y-1">
                <p className="text-[#7C5CE6] font-extrabold">Mẹo kiểm tra:</p>
                <p>Đối chiếu phép nhân hệ số, phép trừ vế với vế và kết quả phép chia cuối cùng.</p>
              </div>
            </div>
          )}

          {stage === 2 && (
            <div className="space-y-2.5">
              <div>
                <p className="text-[11px] font-extrabold uppercase text-[#7C5CE6]">Bước 2 / 3</p>
                <h3 className="font-display text-lg font-black text-[#183B63]">
                  Phân loại lỗi ở Bước 4
                </h3>
                <p className="text-xs text-[#26364A]/80">
                  Dòng sai: <MathExpression latex="y = 270 : 3 = 80" />. Nguyên nhân là gì?
                </p>
              </div>

              <div className="space-y-1.5">
                {ERROR_TYPES.map((err) => (
                  <button
                    key={err.id}
                    type="button"
                    onClick={() => setErrorType(err.id)}
                    className={`w-full rounded-xl border-2 px-3 py-2 text-left text-xs font-bold cursor-pointer ${
                      errorType === err.id
                        ? "border-[#7C5CE6] bg-[#EDE8FF] text-[#183B63]"
                        : "border-[#183B63]/12 bg-white text-[#26364A]"
                    }`}
                  >
                    {err.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleConfirmErrorType}
                className="mf-btn-primary w-full rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Xác nhận loại lỗi
              </button>
            </div>
          )}

          {stage === 3 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-[#25A57A]" />
                <div>
                  <p className="text-[11px] font-extrabold uppercase text-[#25A57A]">Bước 3 / 3</p>
                  <h3 className="font-display text-lg font-black text-[#183B63]">
                    Sửa lại kết quả & Kiểm chứng
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-[#183B63] mb-1">
                    Sửa <MathExpression latex="y = 270 : 3 =" />
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={auditComplete}
                    value={fixedY}
                    onChange={(e) => setFixedY(e.target.value)}
                    placeholder="?"
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-2.5 py-1.5 font-black text-[#183B63] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-[#183B63] mb-1">
                    Tìm lại <MathExpression latex="x =" />
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={auditComplete}
                    value={fixedX}
                    onChange={(e) => setFixedX(e.target.value)}
                    placeholder="?"
                    className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-2.5 py-1.5 font-black text-[#183B63] tabular-nums"
                  />
                </div>
              </div>

              <div className="rounded-xl bg-[#F4F8FD] border border-[#3D83D5]/25 p-2.5 space-y-1.5">
                <p className="text-[11px] font-extrabold text-[#183B63]">
                  Thử lại vào hệ ban đầu:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex items-center gap-1 text-xs font-bold">
                    <MathExpression latex="2x + y =" />
                    <input
                      type="text"
                      inputMode="numeric"
                      disabled={auditComplete}
                      value={verifyEq1}
                      onChange={(e) => setVerifyEq1(e.target.value)}
                      placeholder="?"
                      className="w-14 rounded-lg border border-[#3D83D5]/40 bg-white px-1.5 py-1 font-black tabular-nums"
                    />
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold">
                    <MathExpression latex="x + 2y =" />
                    <input
                      type="text"
                      inputMode="numeric"
                      disabled={auditComplete}
                      value={verifyEq2}
                      onChange={(e) => setVerifyEq2(e.target.value)}
                      placeholder="?"
                      className="w-14 rounded-lg border border-[#3D83D5]/40 bg-white px-1.5 py-1 font-black tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={auditComplete}
                onClick={handleVerifyCorrection}
                className="mf-btn-gold w-full rounded-xl py-2.5 text-sm font-black cursor-pointer disabled:opacity-50"
              >
                {auditComplete ? "Sổ đã được kiểm định" : "Kiểm tra & Hoàn tất"}
              </button>
            </div>
          )}

          <FeedbackPanel status={feedback.status} message={feedback.message} />
        </div>
      </div>
    </div>
  );
}
