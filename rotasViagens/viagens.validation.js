const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

export function validateViagem(body = {}) {
  const errors = [];
  const destino = typeof body.destino === 'string' ? body.destino.trim() : '';
  const data_inicio = typeof body.data_inicio === 'string' ? body.data_inicio : '';
  const data_fim = typeof body.data_fim === 'string' ? body.data_fim : '';
  const descricao = typeof body.descricao === 'string' ? body.descricao.trim() : '';
  const orcamento = body.orcamento === '' || body.orcamento == null ? Number.NaN : Number(body.orcamento);

  if (!destino) errors.push('Destino é obrigatório.');
  else if (destino.length > 120) errors.push('Destino deve ter no máximo 120 caracteres.');

  if (!isRealDate(data_inicio)) errors.push('Data de início deve ser uma data válida no formato AAAA-MM-DD.');
  if (!isRealDate(data_fim)) errors.push('Data de fim deve ser uma data válida no formato AAAA-MM-DD.');
  if (isRealDate(data_inicio) && isRealDate(data_fim) && data_fim < data_inicio) {
    errors.push('Data de fim não pode ser anterior à data de início.');
  }

  if (!Number.isFinite(orcamento) || orcamento < 0 || orcamento > 99999999.99) {
    errors.push('Orçamento deve ser um número entre 0 e 99.999.999,99.');
  }
  if (descricao.length > 2000) errors.push('Descrição deve ter no máximo 2.000 caracteres.');

  return {
    errors,
    value: {
      destino,
      data_inicio,
      data_fim,
      orcamento,
      descricao: descricao || null,
    },
  };
}

export function parseViagemId(value) {
  if (!/^[1-9]\d*$/.test(String(value))) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}