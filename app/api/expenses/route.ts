import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { v4 as uuidv4 } from 'uuid';
import dayjs from 'dayjs';
import { addExpenses, getExpenses, updateExpense, deleteExpense } from '@/services/csvService';
import { CreateExpenseDTO, Expense } from '@/types';

export async function GET() {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const expenses = await getExpenses();
        // Ordenar por data decrescente por padrão
        const sorted = expenses.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());
        return NextResponse.json(sorted);
    } catch (error) {
        return NextResponse.json({ error: 'Falha ao carregar despesas' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const payload = await request.json();
        const items: CreateExpenseDTO[] = Array.isArray(payload) ? payload : [payload];
        const expensesToSave: Expense[] = [];

        for (const body of items) {
            if (body.recorrente && body.meses_recorrencia && body.meses_recorrencia > 0) {
                // Gerar Despesas Recorrentes (Fixas)
                const startDate = dayjs(body.data);
                const meses = body.meses_recorrencia || 12;

                for (let i = 0; i < meses; i++) {
                    const parcelaDate = startDate.add(i, 'month').toISOString();
                    expensesToSave.push({
                        ...body,
                        id: uuidv4(),
                        data: parcelaDate,
                        parcela_atual: '-', // Não é parcelado, é recorrente
                        parcelado: false,
                        numero_parcelas: 1
                    });
                }

            } else if (body.parcelado && body.numero_parcelas > 1) {
                // Gerar Múltiplas Parcelas
                const startDate = dayjs(body.data);

                for (let i = 0; i < body.numero_parcelas; i++) {
                    // Calcula a data da parcela (Data + i meses)
                    const parcelaDate = startDate.add(i, 'month').toISOString();

                    expensesToSave.push({
                        ...body,
                        id: uuidv4(),
                        data: parcelaDate,
                        parcela_atual: `${i + 1}/${body.numero_parcelas}`
                    });
                }
            } else {
                // Gasto Único
                expensesToSave.push({
                    ...body,
                    id: uuidv4(),
                    parcela_atual: '1/1',
                    numero_parcelas: 1,
                    parcelado: false
                });
            }
        }

        await addExpenses(expensesToSave);
        return NextResponse.json({ message: 'Despesas salvas com sucesso', count: expensesToSave.length });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Falha ao salvar despesa' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body: Expense = await request.json();

        if (!body.id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        const updated = await updateExpense(body);
        return NextResponse.json({ message: 'Despesa atualizada', expense: updated });

    } catch (error) {
        return NextResponse.json({ error: 'Falha ao atualizar despesa' }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    const session = await getServerSession(authOptions);
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 });
        }

        await deleteExpense(id);
        return NextResponse.json({ message: 'Despesa excluída com sucesso' });

    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Falha ao excluir despesa' }, { status: 500 });
    }
}
