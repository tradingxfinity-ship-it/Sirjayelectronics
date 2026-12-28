"use client";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="login">
      <div className="login-box">
        <h1>This page didn’t load</h1>
        <p>Check your internet, then try again. Nothing you saved before is lost.</p>
        <p style={{ marginTop: "1.25rem" }}><button className="btn btn-gold btn-big btn-wide" onClick={() => { reset(); location.reload(); }}>Try again</button></p>
      </div>
    </main>
  );
}
