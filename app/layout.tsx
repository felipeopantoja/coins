import React from 'react';
import { Inter } from 'next/font/google';
import AntdRegistry from '@/lib/AntdRegistry';
import AuthProvider from '@/components/AuthProvider';
import AppConfigProvider from '@/components/AppConfigProvider';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata = {
    title: 'Coins - Orçamento Doméstico',
    description: 'Gerenciamento financeiro para casal',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="pt-BR">
            <body className={inter.className}>
                <AuthProvider>
                    <AntdRegistry>
                        <AppConfigProvider>
                            {children}
                        </AppConfigProvider>
                    </AntdRegistry>
                </AuthProvider>
            </body>
        </html>
    );
}
