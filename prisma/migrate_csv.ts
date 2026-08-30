import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { Expense } from '../types';

const prisma = new PrismaClient();

async function main() {
  const CSV_FILE_PATH = path.join(process.cwd(), 'orcamento.csv');
  
  if (!fs.existsSync(CSV_FILE_PATH)) {
      console.log("Nenhum orcamento.csv encontrado. Migração finalizada.");
      return;
  }

  const fileContent = fs.readFileSync(CSV_FILE_PATH, 'utf8');
  
  const expenses: Expense[] = await new Promise((resolve) => {
      Papa.parse<Expense>(fileContent, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true,
          complete: (results) => {
              const mapped = (results.data as Expense[]).map(e => ({
                  ...e,
                  meio_a_meio: e.meio_a_meio === true || String(e.meio_a_meio) === 'true',
                  valor: Number(e.valor) || 0,
                  numero_parcelas: Number(e.numero_parcelas) || 1,
                  parcelado: e.parcelado === true || String(e.parcelado) === 'true'
              }));
              resolve(mapped);
          },
      });
  });

  console.log(`Encontradas ${expenses.length} despesas no orcamento.csv. Migrando para o SQLite...`);

  let successCount = 0;
  for (const exp of expenses) {
      if (!exp.descricao) continue; // Pular linhas vazias
      try {
          await prisma.expense.create({
              data: {
                  id: exp.id,
                  data: String(exp.data || new Date().toISOString()),
                  descricao: exp.descricao,
                  valor: exp.valor,
                  responsavel: exp.responsavel || 'Felipe',
                  cartao_utilizado: exp.cartao_utilizado || 'Felipe',
                  parcelado: exp.parcelado,
                  numero_parcelas: exp.numero_parcelas,
                  parcela_atual: exp.parcela_atual ? String(exp.parcela_atual) : "1/1",
                  meio_a_meio: exp.meio_a_meio
              }
          });
          successCount++;
      } catch (err) {
          // Pode falhar se o ID já existir (ex: rodar script duas vezes)
          console.error(`Erro ao inserir despesa ${exp.id} - ${exp.descricao}:`, err);
      }
  }

  console.log(`Migração concluída! ${successCount} despesas inseridas com sucesso.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
