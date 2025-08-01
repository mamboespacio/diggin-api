import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { verifyLogin } from "@/lib/auth";
import { AuthError } from "@/lib/errors";

const handler = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: '/signin',
    error: '/signin',
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Por favor ingresa email y contraseña");
        }
        
        try {
          const user = await verifyLogin(credentials.email, credentials.password);
          if (!user) throw new Error("Email o contraseña incorrectos");
          // Ensure id is a string as required by NextAuth and fullName is undefined if null
          return {
            ...user,
            id: String(user.id),
            fullName: user.fullName ?? undefined,
          };
        } catch (error) {
          if (error instanceof AuthError) {
            throw new Error(error.message);
          }
          throw new Error("Error en el servidor");
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.fullName = user.fullName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.fullName = token.fullName;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
});

export { handler as GET, handler as POST };
