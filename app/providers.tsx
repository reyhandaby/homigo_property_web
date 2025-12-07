"use client";
import { SessionProvider, useSession } from "next-auth/react";
import { useEffect } from "react";

function TokenSync() {
  const { data } = useSession();
  useEffect(() => {
    const token = (data as unknown as { accessToken?: string })?.accessToken;
    if (typeof token === "string") localStorage.setItem("token", token);
  }, [data]);
  return null;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <TokenSync />
      {children}
    </SessionProvider>
  );
}
