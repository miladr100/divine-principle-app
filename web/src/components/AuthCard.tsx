export function AuthCard({ title, lede, children }: { title: string; lede?: string; children: React.ReactNode }) {
  return (
    <section className="auth-page">
      <div className="auth-card">
        <h1>{title}</h1>
        {lede ? <p>{lede}</p> : null}
        {children}
      </div>
    </section>
  );
}
