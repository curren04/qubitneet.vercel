export default function OnboardingOverlay({ onUnderstand }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-xs rounded-xl border border-border bg-card p-4 text-foreground shadow-2xl">
        <h2 className="text-[18px] font-bold">NEET Pulse</h2>
        <button
          type="button"
          onClick={onUnderstand}
          className="mt-4 inline-flex min-h-[44px] w-full select-none items-center justify-center rounded-lg bg-primary px-4 py-2 text-[14px] font-bold text-primary-foreground"
        >
          Start
        </button>
      </div>
    </div>
  );
}
