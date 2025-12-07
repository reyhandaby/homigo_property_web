import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";

function mergeUserToken(token: Record<string, unknown>, user: Partial<{ id: string; name: string; email: string; role: string; token: string }>) {
  const t = token as Record<string, unknown> & { user?: { id?: string | null; name?: string | null; email?: string | null; role?: string }; accessToken?: string };
  t.user = { id: user?.id ?? null, name: user?.name ?? null, email: user?.email ?? null, role: user?.role };
  if (user?.token) t.accessToken = user.token;
  return t;
}

async function socialLogin(provider: string, t: Record<string, unknown>, user: Partial<{ email?: string; name?: string }>, profile: Partial<{ email?: string; name?: string; picture?: string; image?: string }>) {
  const tokenShape = t as Record<string, unknown> & { user?: { id?: string | null; name?: string | null; email?: string | null; role?: string }; accessToken?: string };
  const email = tokenShape.user?.email || user?.email || profile?.email;
  const name = (tokenShape.user?.name as string | undefined) || user?.name || profile?.name;
  const image = profile?.picture || profile?.image;
  if (!email) return tokenShape;
  const res = await fetch("http://localhost:8000/api/auth/social", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ provider, email, name, profile_pic_url: image }),
  });
  const data: { token?: string; user?: { role?: string } } = await res.json().catch(() => ({}) as { token?: string; user?: { role?: string } });
  if (data?.token) tokenShape.accessToken = data.token;
  if (data?.user?.role) tokenShape.user = { ...(tokenShape.user || {}), role: data.user.role };
  return tokenShape;
}

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const res = await fetch("http://localhost:8000/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: credentials?.email, password: credentials?.password }),
          });
          const data: { token?: string; user?: { id: number; name?: string | null; email: string; role: string } } = await res.json().catch(() => ({}) as unknown as { token?: string; user?: { id: number; name?: string | null; email: string; role: string } });
          if (!res.ok) return null;
          return { id: String(data?.user?.id), name: data?.user?.name || undefined, email: data?.user?.email, role: data?.user?.role, token: data?.token } as { id: string; name?: string; email: string; role: string; token?: string };
        } catch {
          return null;
        }
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          }),
        ]
      : []),
    ...(process.env.FACEBOOK_CLIENT_ID && process.env.FACEBOOK_CLIENT_SECRET
      ? [
          Facebook({
            clientId: process.env.FACEBOOK_CLIENT_ID!,
            clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user, account, profile }) {
      let t = token as Record<string, unknown> & { user?: { id?: string | null; name?: string | null; email?: string | null; role?: string }; accessToken?: string };
      if (user) t = mergeUserToken(t, user as Partial<{ id: string; name: string; email: string; role: string; token: string }>);
      if (account && account.provider !== "credentials") t = await socialLogin(account.provider, t, user as Partial<{ email?: string; name?: string }>, profile as Partial<{ email?: string; name?: string; picture?: string; image?: string }>);
      return t as Record<string, unknown>;
    },
    async session({ session, token }) {
      const t = token as Record<string, unknown> & { user?: { id?: string | null; name?: string | null; email?: string | null; role?: string }; accessToken?: string };
      return { ...session, user: t.user, accessToken: t.accessToken } as unknown as import("next-auth").Session;
    },
  },
});

export { handler as GET, handler as POST };
