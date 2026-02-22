"use client";
import { useState, useMemo } from "react";

function decodeJwt(token: string): { header: any; payload: any; signature: string; error?: string } {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return { header: null, payload: null, signature: "", error: "Invalid JWT: expected 3 parts" };
    const decode = (s: string) => JSON.parse(atob(s.replace(/-/g, "+").replace(/_/g, "/")));
    return { header: decode(parts[0]), payload: decode(parts[1]), signature: parts[2] };
  } catch (e: any) {
    return { header: null, payload: null, signature: "", error: e.message };
  }
}

function isExpired(payload: any): boolean {
  if (!payload?.exp) return false;
  return payload.exp * 1000 < Date.now();
}

function formatDate(ts: number): string {
  return new Date(ts * 1000).toLocaleString();
}

export default function Home() {
  const [token, setToken] = useState("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c");
  const decoded = useMemo(() => decodeJwt(token), [token]);
  const expired = decoded.payload ? isExpired(decoded.payload) : false;

  const claims = decoded.payload ? Object.entries(decoded.payload) : [];
  const knownClaims: Record<string, string> = {
    sub: "Subject", iss: "Issuer", aud: "Audience", exp: "Expiration", iat: "Issued At",
    nbf: "Not Before", jti: "JWT ID", name: "Name", email: "Email", role: "Role",
  };

  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-2">🔐 JWT Decoder</h1>
      <p className="text-gray-400 mb-6">Paste a JWT to decode and inspect it</p>

      <textarea
        value={token}
        onChange={(e) => setToken(e.target.value.trim())}
        placeholder="Paste your JWT here..."
        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-sm font-mono min-h-[80px] resize-none mb-6"
      />

      {decoded.error && <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 mb-6">{decoded.error}</div>}

      {decoded.header && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <h2 className="text-sm text-gray-400 mb-3">Header</h2>
            <pre className="text-sm font-mono text-blue-300">{JSON.stringify(decoded.header, null, 2)}</pre>
          </div>
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm text-gray-400">Status</h2>
              {decoded.payload?.exp && (
                <span className={`text-xs px-2 py-1 rounded ${expired ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"}`}>
                  {expired ? "Expired" : "Valid"}
                </span>
              )}
            </div>
            <div className="space-y-2 text-sm">
              <div><span className="text-gray-500">Algorithm:</span> {decoded.header.alg}</div>
              <div><span className="text-gray-500">Type:</span> {decoded.header.typ}</div>
              {decoded.payload?.exp && <div><span className="text-gray-500">Expires:</span> {formatDate(decoded.payload.exp)}</div>}
              {decoded.payload?.iat && <div><span className="text-gray-500">Issued:</span> {formatDate(decoded.payload.iat)}</div>}
            </div>
          </div>
        </div>
      )}

      {claims.length > 0 && (
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800 mb-6">
          <h2 className="text-sm text-gray-400 mb-3">Payload Claims</h2>
          <div className="space-y-2">
            {claims.map(([key, value]) => (
              <div key={key} className="flex items-center gap-3 text-sm py-1 border-b border-gray-800/50">
                <code className="bg-gray-800 px-2 py-0.5 rounded text-xs w-16 text-center">{key}</code>
                <span className="text-xs text-gray-500 w-24">{knownClaims[key] || "Custom"}</span>
                <span className="flex-1 font-mono text-xs">
                  {typeof value === "number" && (key === "exp" || key === "iat" || key === "nbf")
                    ? formatDate(value)
                    : JSON.stringify(value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {decoded.signature && (
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h2 className="text-sm text-gray-400 mb-2">Signature</h2>
          <code className="text-xs font-mono text-gray-500 break-all">{decoded.signature}</code>
        </div>
      )}
    </main>
  );
}
