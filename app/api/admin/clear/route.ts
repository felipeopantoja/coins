import { NextRequest, NextResponse } from 'next/server';
import { clearAllExpenses } from '@/services/csvService';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);

    if (session?.user?.role !== 'admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        await clearAllExpenses();
        return NextResponse.json({ message: 'Banco de dados limpo com sucesso' });
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao limpar banco de dados' }, { status: 500 });
    }
}
