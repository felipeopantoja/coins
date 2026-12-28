import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import prisma from "./prisma";

const rateLimitMap = new Map<string, { count: number; lastAttempt: number }>();
const MAX_ATTEMPTS = 5;
const BLOCK_DURATION_MS = 5 * 60 * 1000;

// Limpeza periódica de entradas expiradas para evitar vazamento de memória
function cleanupRateLimitMap() {
    const now = Date.now();
    for (const [key, value] of rateLimitMap.entries()) {
        if (now - value.lastAttempt > BLOCK_DURATION_MS * 2) {
            rateLimitMap.delete(key);
        }
    }
}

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

                cleanupRateLimitMap();

                const cleanUser = credentials.username.toLowerCase().trim();
                const rawIp = (req?.headers?.['x-forwarded-for'] as string) || '';
                const clientIp = rawIp.split(',')[0].trim() || 'local';
                const identifier = `login_${cleanUser}_${clientIp}`;
                const now = Date.now();

                const attemptInfo = rateLimitMap.get(identifier) || { count: 0, lastAttempt: 0 };
                
                if (attemptInfo.count >= MAX_ATTEMPTS) {
                    if (now - attemptInfo.lastAttempt < BLOCK_DURATION_MS) {
                        throw new Error("Muitas tentativas falhas. Tente novamente em alguns minutos.");
                    } else {
                        attemptInfo.count = 0;
                    }
                }

                try {
                    const user = await prisma.user.findUnique({
                        where: { username: credentials.username }
                    });

                    if (user && user.hash) {
                        const isValid = bcrypt.compareSync(credentials.password, user.hash);
                        if (isValid) {
                            rateLimitMap.delete(identifier);
                            return { id: user.id, name: user.name, email: user.username, role: user.role };
                        }
                    }
                } catch (error) {
                    console.error("Database error during login:", error);
                }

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
        error: "/login",
    }
};
