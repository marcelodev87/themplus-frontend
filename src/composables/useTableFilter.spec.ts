import { describe, expect, it } from 'vitest';
import { useTableFilter } from './useTableFilter';

const { filterMethod } = useTableFilter();

const cols = [
  { name: 'name', field: 'name' },
  { name: 'owner', field: 'owner.name' },
  { name: 'action', field: 'name' },
];
const noop = () => undefined;

const rows = [
  { name: 'Louvor', owner: { name: 'Ana' } },
  { name: 'Finanças', owner: { name: 'Carlos' } },
  { name: 'Kids', owner: null },
];

describe('useTableFilter / filterMethod', () => {
  it('devolve todas as linhas quando o termo está vazio', () => {
    expect(filterMethod(rows, '   ', cols, noop)).toBe(rows);
  });

  it('ignora maiúsculas/minúsculas e espaços ao redor', () => {
    expect(filterMethod(rows, '  LOUV ', cols, noop)).toEqual([rows[0]]);
  });

  it('procura em campos aninhados', () => {
    expect(filterMethod(rows, 'carlos', cols, noop)).toEqual([rows[1]]);
  });

  it('não quebra com valores nulos', () => {
    expect(filterMethod(rows, 'kids', cols, noop)).toEqual([rows[2]]);
  });

  it('nunca procura na coluna de ações', () => {
    const onlyAction = [{ name: 'action', field: 'name' }];

    expect(filterMethod(rows, 'louvor', onlyAction, noop)).toEqual([]);
  });
});
