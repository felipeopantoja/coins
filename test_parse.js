const fs = require('fs');
const XLSX = require('xlsx');

const raw = fs.readFileSync('./compras13032026.csv');
const workbook = XLSX.read(raw, { type: 'buffer' });
const sheetName = workbook.SheetNames[0];
const sheet = workbook.Sheets[sheetName];
const json = XLSX.utils.sheet_to_json(sheet, { raw: false });

console.log("JSON:", json.slice(0, 2));

let payload = [];
const firstRowKeys = Object.keys(json[0] || {});
if (firstRowKeys.length === 1 && typeof firstRowKeys[0] === 'string' && firstRowKeys[0].includes(';')) {
    const headerStr = firstRowKeys[0];
    const headers = headerStr.split(';').map(h => h.trim().toUpperCase());

    const descIndex = headers.findIndex(h => h.includes('DESCRICAO') || h.includes('DESCRIÇÃO'));
    const valIndex = headers.findIndex(h => h.includes('VALOR'));
    const respIndex = headers.findIndex(h => h.includes('RESPONSAVEL') || h.includes('RESPONSÁVEL') || h.includes('RESPONSÁVEL'));
    const cartaoIndex = headers.findIndex(h => h.includes('CARTAO') || h.includes('CARTÃO'));

    payload = json.map((row) => {
        const values = row[headerStr]?.toString().split(';') || [];
        let valorRaw = valIndex !== -1 ? values[valIndex] : '0';
        console.log("valorRaw:", valorRaw, typeof valorRaw);
        let valorClean = typeof valorRaw === 'string' ? valorRaw.replace('R$', '').trim().replace(/\./g, '').replace(',', '.') : String(valorRaw);
        console.log("valorClean:", valorClean, "Number:", Number(valorClean));

        return {
            descricao: (descIndex !== -1 ? values[descIndex] : '') || 'Sem descrição',
            valor: Number(valorClean) || 0,
        };
    }).filter(item => item.valor > 0);
}
console.log(payload.slice(0, 2));
