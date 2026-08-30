import prisma from '@/lib/prisma';
import { Expense } from '@/types';

// O nome do arquivo foi mantido como csvService.ts para evitar quebrar importações,
// mas as funções agora utilizam o Prisma (SQLite) diretamente.

export const getExpenses = async (): Promise<Expense[]> => {
    const expenses = await prisma.expense.findMany({
        orderBy: { createdAt: 'asc' }
    });
    
    // Mapeamento necessário por causa dos casts do Prisma x Types
    return expenses.map(e => ({
        id: e.id,
        data: e.data,
        descricao: e.descricao,
        valor: e.valor,
        responsavel: e.responsavel as any,
        cartao_utilizado: e.cartao_utilizado as any,
        parcelado: e.parcelado,
        numero_parcelas: e.numero_parcelas,
        parcela_atual: e.parcela_atual,
        meio_a_meio: e.meio_a_meio
    }));
};

export const addExpenses = async (newExpenses: Expense[]) => {
    // Insere múltiplas despesas de uma vez
    await prisma.expense.createMany({
        data: newExpenses.map(e => ({
            id: e.id,
            data: e.data || new Date().toISOString(),
            descricao: e.descricao,
            valor: e.valor,
            responsavel: e.responsavel || 'Felipe',
            cartao_utilizado: e.cartao_utilizado || 'Felipe',
            parcelado: e.parcelado || false,
            numero_parcelas: e.numero_parcelas || 1,
            parcela_atual: e.parcela_atual || '1/1',
            meio_a_meio: e.meio_a_meio || false
        }))
    });
    return newExpenses;
};

export const updateExpense = async (updatedExpense: Expense) => {
    const updated = await prisma.expense.update({
        where: { id: updatedExpense.id },
        data: {
            data: updatedExpense.data,
            descricao: updatedExpense.descricao,
            valor: updatedExpense.valor,
            responsavel: updatedExpense.responsavel,
            cartao_utilizado: updatedExpense.cartao_utilizado,
            parcelado: updatedExpense.parcelado,
            numero_parcelas: updatedExpense.numero_parcelas,
            parcela_atual: updatedExpense.parcela_atual,
            meio_a_meio: updatedExpense.meio_a_meio
        }
    });
    
    return {
        ...updated,
        responsavel: updated.responsavel as any,
        cartao_utilizado: updated.cartao_utilizado as any
    };
};

export const clearAllExpenses = async () => {
    await prisma.expense.deleteMany({});
    return true;
};

export const deleteExpense = async (id: string) => {
    await prisma.expense.delete({
        where: { id }
    });
    return true;
};
