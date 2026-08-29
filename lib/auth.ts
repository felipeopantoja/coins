import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";

// Rate limiting state (in-memory)
// Mapeia o IP ou username para o número de tentativas e o tempo do último erro
const rateLimitMap = new Map<string, { count: number; lastAttempt: number }>();
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 5 * 60 * 1000; // 5 minutos

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                username: { label: "Username", type: "text", placeholder: "felipe" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials, req) {
                if (!credentials?.username || !credentials?.password) {
                    return null;
                }

                const identifier = (req?.headers?.['x-forwarded-for'] as string) || credentials.username;
                const now = Date.now();

                // Verifica o rate limit
                const attemptInfo = rateLimitMap.get(identifier) || { count: 0, lastAttempt: 0 };
                
                if (attemptInfo.count >= MAX_ATTEMPTS) {
                    if (now - attemptInfo.lastAttempt < BLOCK_DURATION_MS) {
                        throw new Error("Muitas tentativas falhas. Tente novamente em alguns minutos.");
                    } else {
                        // Reset se já passou o tempo
                        attemptInfo.count = 0;
                    }
                }

                const users = [
                    { id: "1", name: "Felipe", username: "felipe", hash: process.env.USER_FELIPE_HASH || "", role: "user" },
                    { id: "2", name: "Iolanda", username: "iolanda", hash: process.env.USER_IOLANDA_HASH || "", role: "user" },
                    { id: "3", name: "Administrador", username: "admin", hash: process.env.USER_ADMIN_HASH || "", role: "admin" },
                ];

                const user = users.find(u => u.username === credentials.username);

                if (user && user.hash) {
                    // Verifica o hash
                    const isValid = bcrypt.compareSync(credentials.password, user.hash);
                    if (isValid) {
                        // Login com sucesso, limpa tentativas
                        rateLimitMap.delete(identifier);
                        return { id: user.id, name: user.name, email: user.username, role: user.role };
                    }
                }

                // Login falhou, incrementa a contagem
                attemptInfo.count += 1;
                attemptInfo.lastAttempt = now;
                rateLimitMap.set(identifier, attemptInfo);
                
                return null;
            }
        })
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.role = user.role;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.role = token.role as string;
            }
            return session;
        }
    },
    pages: {
        signIn: "/login",
    }
};
