export default function ConfirmEndModal({
  hasUnanswered,
  onCancel,
  onConfirm,
}: {
  hasUnanswered: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
        <h2 className="text-xl font-bold text-slate-950">검사를 종료하시겠습니까?</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          종료 후에는 답변을 수정할 수 없으며, 현재 응답을 기준으로 결과가 분석됩니다.
        </p>
        {hasUnanswered && (
          <p className="mt-3 rounded-md bg-orange-50 p-3 text-sm font-semibold text-orange-700">
            미응답 문항이 있습니다. 그래도 종료하시겠습니까?
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">
            계속 풀기
          </button>
          <button type="button" onClick={onConfirm} className="rounded-md bg-navy-900 px-4 py-2 text-sm font-semibold text-white">
            종료하고 결과 보기
          </button>
        </div>
      </div>
    </div>
  );
}
