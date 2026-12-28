import { NextRequest, NextResponse } from 'next/server';
import { clearAllExpenses } from '@/services/csvService';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json().catch(() => ({}));
        const { password, confirmText } = body;

        if (confirmText !== 'EXCLUIR_TUDO_PERMANENTEMENTE') {
            return NextResponse.json({ 
                error: 'Ação destrutiva bloqueada. É obrigatório confirmar o texto de segurança.' 
            }, { status: 400 });
        }

        if (!password) {
            return NextResponse.json({ error: 'Senha de administrador obrigatória para esta operação.' }, { status: 400 });
        }

        const adminUser = await prisma.user.findUnique({
            where: { username: session.user.email || 'admin' }
        });

        if (!adminUser || !bcrypt.compareSync(password, adminUser.hash)) {
            return NextResponse.json({ error: 'Senha incorreta. Acesso negado.' }, { status: 403 });
        }

        await clearAllExpenses();
        return NextResponse.json({ message: 'Banco de dados limpo com sucesso' });
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao limpar banco de dados' }, { status: 500 });
    }
}
