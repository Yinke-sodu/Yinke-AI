export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full min-h-screen" style={{ background: "var(--bg-card)" }}>
      <main className="flex-1 min-w-0 overflow-auto">{children}</main>
    </div>
  );
}
