import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { Expense } from '@/types';

const CSV_FILE_PATH = path.join(process.cwd(), 'orcamento.csv');

// Garante que o arquivo existe
const initializeFile = () => {
    if (!fs.existsSync(CSV_FILE_PATH)) {
        fs.writeFileSync(CSV_FILE_PATH, '');
    }
};

export const getExpenses = async (): Promise<Expense[]> => {
    initializeFile();
    const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf8');

    return new Promise((resolve) => {
        Papa.parse<Expense>(fileContent, {
            header: true,
            skipEmptyLines: true,
            dynamicTyping: true, // Converte números e booleanos automaticamente
            complete: (results) => {
                const mapped = (results.data as Expense[]).map(e => ({
                    ...e,
                    meio_a_meio: e.meio_a_meio === true || String(e.meio_a_meio) === 'true'
                }));
                resolve(mapped);
            },
        });
    });
};

export const saveExpenses = async (expenses: Expense[]) => {
    const csv = Papa.unparse(expenses);
    fs.writeFileSync(CSV_FILE_PATH, csv);
};

export const addExpenses = async (newExpenses: Expense[]) => {
    const current = await getExpenses();
    const updated = [...current, ...newExpenses];
    await saveExpenses(updated);
    return newExpenses;
};

export const updateExpense = async (updatedExpense: Expense) => {
    const current = await getExpenses();
    const index = current.findIndex(e => e.id === updatedExpense.id);
    if (index !== -1) {
        current[index] = updatedExpense;
        await saveExpenses(current);
        return updatedExpense;
    }
    throw new Error('Expense not found');
};

export const clearAllExpenses = async () => {
    fs.writeFileSync(CSV_FILE_PATH, '');
    return true;
};

export const deleteExpense = async (id: string) => {
    const current = await getExpenses();
    const filtered = current.filter(e => e.id !== id);
    if (filtered.length !== current.length) {
        await saveExpenses(filtered);
        return true;
    }
    throw new Error('Expense not found');
};
