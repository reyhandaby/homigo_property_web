"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, getProviders } from "next-auth/react";
import Image from "next/image";

export default function UnifiedAuthPage() {
  const [loginRole, setLoginRole] = useState<"user" | "tenant">("user");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loginMessage, setLoginMessage] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [socialMessage, setSocialMessage] = useState<string | null>(null);
  const [socialLoading, setSocialLoading] = useState(false);
  const [providers, setProviders] = useState<Record<string, { id: string; name: string }> | null>(null);

  useEffect(() => {
    getProviders().then((p) => setProviders(p as any)).catch(() => setProviders(null));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginMessage(null);
    setLoginLoading(true);
    try {
      const result = await signIn("credentials", { email: loginEmail, password: loginPassword, redirect: false });
      if (!result?.ok) throw new Error(result?.error || "Login gagal");
      const target = loginRole === "tenant" ? "/tenant/profile" : "/user/profile";
      window.location.href = target;
    } catch (err: unknown) {
      setLoginMessage(err instanceof Error ? err.message : "Terjadi kesalahan");
    } finally {
      setLoginLoading(false);
    }
  };

  

  const loginGoogle = async () => {
    setSocialMessage(null);
    setSocialLoading(true);
    try {
      await signIn("google", { callbackUrl: "/user/profile" });
    } catch (err: unknown) {
      setSocialMessage(err instanceof Error ? err.message : "Terjadi kesalahan");
      setSocialLoading(false);
    }
  };
  const loginFacebook = async () => {
    setSocialMessage(null);
    setSocialLoading(true);
    try {
      await signIn("facebook", { callbackUrl: "/user/profile" });
    } catch (err: unknown) {
      setSocialMessage(err instanceof Error ? err.message : "Terjadi kesalahan");
      setSocialLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-6 py-12">
      <div className="max-w-6xl w-full grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Masuk ke PropertyRent</h1>
            <p className="text-sm text-gray-600">Selamat datang kembali</p>
          </div>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div className="flex items-center gap-2 text-xs text-black">
              <button type="button" onClick={() => setLoginRole('user')} className={`rounded-full px-3 py-1 border ${loginRole==='user'?'border-sky-600 text-sky-700':'border-gray-300 text-gray-700'}`}>User</button>
              <button type="button" onClick={() => setLoginRole('tenant')} className={`rounded-full px-3 py-1 border ${loginRole==='tenant'?'border-sky-600 text-sky-700':'border-gray-300 text-gray-700'}`}>Tenant</button>
            </div>
            <div className="space-y-2">
              <label className="text-sm text-black">Email</label>
              <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-black">Password</label>
              <input type="password" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} className="w-full rounded-xl border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-sky-500 text-black" />
            </div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-2 text-sm text-black">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span>Ingat saya</span>
              </label>
              <Link href="/auth/reset" className="text-sm text-sky-700">Lupa password?</Link>
            </div>
            <button type="submit" disabled={loginLoading} className="w-full rounded-full bg-sky-600 text-white px-6 py-2.5 text-sm hover:bg-sky-700 transition-colors disabled:opacity-60">{loginLoading ? "Memproses..." : "Login"}</button>
            {loginMessage && <div className="text-sm text-black">{loginMessage}</div>}
          </form>
          <div className="mt-8">
            <div className="flex items-center gap-3">
              <div className="h-px bg-gray-200 w-full" />
              <span className="text-xs text-gray-500">atau</span>
              <div className="h-px bg-gray-200 w-full" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button onClick={loginGoogle} disabled={socialLoading || !providers?.google} className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-800 hover:bg-gray-50 disabled:opacity-60">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M21.35 11.1h-9.18v2.99h5.27c-.23 1.5-1.58 4.39-5.27 4.39a6.09 6.09 0 1 1 0-12.18 5.95 5.95 0 0 1 4.2 1.7l2.87-2.87A9.63 9.63 0 1 0 12.17 22c5.53 0 9.83-3.88 9.83-9.34 0-.63-.07-1.11-.15-1.56Z" fill="#EA4335"/></svg>
                Google
              </button>
              <button onClick={loginFacebook} disabled={socialLoading || !providers?.facebook} className="flex items-center justify-center gap-2 rounded-xl border border-gray-300 px-3 py-2 text-sm text-gray-800 hover:bg-gray-50 disabled:opacity-60">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M22 12a10 10 0 1 0-11.5 9.9v-7h-2v-3h2v-2.3c0-2 1.2-3.1 3-3.1.9 0 1.8.1 1.8.1v2h-1c-1 0-1.3.6-1.3 1.2V12h2.2l-.4 3h-1.8v7A10 10 0 0 0 22 12Z" fill="#1877F2"/></svg>
                Facebook
              </button>
            </div>
            {!providers && <div className="mt-2 text-xs text-gray-500">Login sosial belum dikonfigurasi</div>}
            {socialMessage && <div className="mt-3 text-sm text-black">{socialMessage}</div>}
          </div>
          <div className="mt-8 text-center">
            <span className="text-sm text-gray-600">Belum punya akun?</span>{" "}
            <Link href="/auth/register" className="text-sm text-sky-700">Buat akun</Link>
          </div>
        </div>
        <div className="hidden md:block">
          <div className="relative h-full w-full min-h-[420px] rounded-3xl overflow-hidden border border-gray-200 shadow-sm">
            <Image src="https://images.unsplash.com/photo-1494526585095-c41746248156?q=80&w=1200&auto=format&fit=crop" alt="Property" fill className="object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
}
