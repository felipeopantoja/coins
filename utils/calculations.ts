import { Expense } from '@/types';
import dayjs from 'dayjs';

interface SettlementResult {
    totalGeral: number;
    totalGastosFelipe: number; // Tudo que é Resp. Felipe
    totalGastosIolanda: number; // Tudo que é Resp. Iolanda
    totalPartilhado: number; // Tudo que é Resp. Partilhado

    totalPagoFelipe: number; // Tudo pago no Cartão Felipe
    totalPagoIolanda: number; // Tudo pago no Cartão Iolanda

    felipeDeve: number; // Se positivo, Felipe paga Iolanda. Se negativo, recebe.
    mensagem: string; // Ex: "Felipe deve R$ 50,00 para Iolanda"
}

export const calculateSettlement = (expenses: Expense[], monthDate: dayjs.Dayjs): SettlementResult => {
    // 1. Filtrar pelo mês
    const monthlyExpenses = expenses.filter(e => dayjs(e.data).isSame(monthDate, 'month'));

    // 2. Inicializar acumuladores
    let totalGeral = 0;
    let totalGastosFelipe = 0; // Responsabilidade
    let totalGastosIolanda = 0; // Responsabilidade
    let totalPartilhadoNormal = 0;
    let totalPartilhadoMeioAMeio = 0;
    let totalPagoFelipe = 0; // Cash out
    let totalPagoIolanda = 0; // Cash out

    // 3. Iterar e somar
    monthlyExpenses.forEach(app => {
        const val = Number(app.valor); // Garantir number
        totalGeral += val;

        // Somar Responsabilidades Nominais
        if (app.meio_a_meio) {
            totalPartilhadoMeioAMeio += val;
        } else {
            if (app.responsavel === 'Felipe') totalGastosFelipe += val;
            else if (app.responsavel === 'Iolanda') totalGastosIolanda += val;
            else if (app.responsavel === 'Partilhado') totalPartilhadoNormal += val;
        }

        // Somar Pagamentos Reais (Quem passou o cartão)
        if (app.cartao_utilizado === 'Felipe') totalPagoFelipe += val;
        else if (app.cartao_utilizado === 'Iolanda') totalPagoIolanda += val;
    });

    // 4. Calcular Responsabilidade Final Ajustada (Aplicando a regra 58/42 e 50/50)
    // Felipe paga: Seus gastos + 58% dos partilhados normais + 50% dos meio-a-meio
    const responsabilidadeRealFelipe = totalGastosFelipe + (totalPartilhadoNormal * 0.58) + (totalPartilhadoMeioAMeio * 0.5);

    // Iolanda paga: Seus gastos + 42% dos partilhados normais + 50% dos meio-a-meio
    const responsabilidadeRealIolanda = totalGastosIolanda + (totalPartilhadoNormal * 0.42) + (totalPartilhadoMeioAMeio * 0.5);

    // 5. Calcular Acerto de Contas
    // O que Felipe DEVERIA pagar MENOS o que ele REALMENTE pagou.
    // Se (Resp > Pago) -> Ele pagou menos do que devia -> Deve pagar a diferença (POSITIVO)
    // Se (Resp < Pago) -> Ele pagou mais do que devia -> Deve receber a diferença (NEGATIVO)
    const saldoFelipe = responsabilidadeRealFelipe - totalPagoFelipe;

    // Formatar mensagem
    let mensagem = '';
    const valorAbsoluto = Math.abs(saldoFelipe);
    const valorFormatado = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorAbsoluto);

    if (Math.abs(saldoFelipe) < 0.01) {
        mensagem = 'Contas zeradas! Ninguém deve nada.';
    } else if (saldoFelipe > 0) {
        mensagem = `Felipe deve ${valorFormatado} para Iolanda`;
    } else {
        mensagem = `Iolanda deve ${valorFormatado} para Felipe`;
    }

    return {
        totalGeral,
        totalGastosFelipe: responsabilidadeRealFelipe, // Retornando já o ajustado para exibir nos cards? Talvez seja melhor mostrar o bruto e o ajustado se distinguirem. Vamos manter o ajustado como "Sua Parte".
        totalGastosIolanda: responsabilidadeRealIolanda,
        totalPartilhado: totalPartilhadoNormal + totalPartilhadoMeioAMeio,
        totalPagoFelipe,
        totalPagoIolanda,
        felipeDeve: saldoFelipe,
        mensagem
    };
};
