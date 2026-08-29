import { calculateSettlement } from '@/utils/calculations';
import { Expense } from '@/types';
import dayjs from 'dayjs';

describe('calculateSettlement', () => {
    const mockMonth = dayjs('2024-03-01');

    const createExpense = (valor: number, responsavel: string, cartao: string): Expense => ({
        id: '1',
        data: '2024-03-15',
        descricao: 'Teste',
        categoria: 'Teste',
        valor,
        responsavel: responsavel as 'Felipe' | 'Iolanda' | 'Partilhado',
        cartao_utilizado: cartao as 'Felipe' | 'Iolanda',
        parcela_atual: 1,
        total_parcelas: 1
    });

    test('Deve retornar zerado se não houver despesas', () => {
        const result = calculateSettlement([], mockMonth);
        expect(result.felipeDeve).toBeCloseTo(0);
        expect(result.mensagem).toContain('Contas zeradas');
    });

    test('Despesa Partilhada: Felipe paga tudo -> Iolanda deve 44%', () => {
        // Gasto de 100. Felipe pagou 100.
        // Resp Felipe: 56. Resp Iolanda: 44.
        // Felipe pagou 100, devia 56. Pagou 44 a mais.
        // Saldo Felipe: 56 (resp) - 100 (pago) = -44 (Recebe 44).
        const expenses = [createExpense(100, 'Partilhado', 'Felipe')];
        const result = calculateSettlement(expenses, mockMonth);

        expect(result.totalPartilhado).toBe(100);
        expect(result.felipeDeve).toBeCloseTo(-44);
        expect(result.mensagem).toMatch(/Iolanda deve R\$\s44,00/);
    });

    test('Despesa Partilhada: Iolanda paga tudo -> Felipe deve 56%', () => {
        // Gasto de 100. Iolanda pagou 100.
        // Resp Felipe: 56. Resp Iolanda: 44.
        // Felipe pagou 0, devia 56. Deve pagar 56.
        // Saldo Felipe: 56 (resp) - 0 (pago) = 56 (Paga 56).
        const expenses = [createExpense(100, 'Partilhado', 'Iolanda')];
        const result = calculateSettlement(expenses, mockMonth);

        expect(result.felipeDeve).toBeCloseTo(56);
        expect(result.mensagem).toMatch(/Felipe deve R\$\s56,00/);
    });

    test('Despesa Felipe: Iolanda paga -> Felipe deve 100%', () => {
        // Gasto de 100 do Felipe. Iolanda pagou.
        // Resp Felipe: 100. Felipe pagou 0.
        // Deve pagar 100.
        const expenses = [createExpense(100, 'Felipe', 'Iolanda')];
        const result = calculateSettlement(expenses, mockMonth);

        expect(result.felipeDeve).toBe(100);
        expect(result.mensagem).toMatch(/Felipe deve R\$\s100,00/);
    });

    test('Cenário Misto Complexo', () => {
        const expenses = [
            createExpense(100, 'Partilhado', 'Felipe'), // Felipe paga, Iolanda deve 44
            createExpense(50, 'Iolanda', 'Felipe'),     // Felipe paga conta da Iolanda, ela deve 50
            createExpense(200, 'Partilhado', 'Iolanda') // Iolanda paga, Felipe deve 112 (56% de 200)
        ];

        // Balanço:
        // Felipe pagou: 100 + 50 = 150
        // Iolanda pagou: 200

        // Responsabilidade Felipe:
        // 56% de 100 = 56
        // 0 de 50 = 0
        // 56% de 200 = 112
        // Total Resp Felipe: 168

        // Saldo Felipe = Resp (168) - Pago (150) = 18 (Deve pagar 18)

        const result = calculateSettlement(expenses, mockMonth);
        expect(result.felipeDeve).toBeCloseTo(18);
        expect(result.mensagem).toMatch(/Felipe deve R\$\s18,00/);
    });
});
