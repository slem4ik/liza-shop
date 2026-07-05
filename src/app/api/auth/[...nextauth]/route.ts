import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// Роут NextAuth: обрабатывает вход, выход и получение сессии
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
