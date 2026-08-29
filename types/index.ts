export type Responsavel = 'Felipe' | 'Iolanda' | 'Partilhado';
export type Cartao = 'Felipe' | 'Iolanda';

export interface Expense {
    id: string;
    data: string; // ISO Date
    descricao: string;
    valor: number;
    responsavel: Responsavel;
    cartao_utilizado: Cartao;
    parcelado: boolean;
    numero_parcelas: number;
    parcela_atual: string; // "1/5"
    meio_a_meio?: boolean;
}

export type CreateExpenseDTO = Omit<Expense, 'id'> & {
    // Campos auxiliares para o formulário, se necessário
    parcela_inicial?: number;
    recorrente?: boolean;
    meses_recorrencia?: number;
};
