import { describe, expect, it } from 'vitest';
import type { QuasarTable } from 'src/ts/interfaces/framework/Quasar';
import { useSortMethod } from './useTableSort';

const columns: QuasarTable[] = [
  { name: 'name', label: 'Nome', field: 'name' },
  { name: 'value', label: 'Valor', field: 'value' },
  { name: 'owner', label: 'Dono', field: 'owner.name' },
  {
    name: 'upper',
    label: 'Maiúsculo',
    field: (row: { name: string }) => row.name.toUpperCase(),
  },
];

const { sortRows } = useSortMethod(columns);

describe('useSortMethod / sortRows', () => {
  it('ordena números de forma crescente e decrescente', () => {
    const rows = [{ value: 10 }, { value: 2 }, { value: 33 }];

    expect(sortRows(rows, 'value', false).map((r) => r.value)).toEqual([
      2, 10, 33,
    ]);
    expect(sortRows(rows, 'value', true).map((r) => r.value)).toEqual([
      33, 10, 2,
    ]);
  });

  it('ordena texto respeitando acentos (pt-BR) e números dentro do texto', () => {
    const rows = [
      { name: 'Beto' },
      { name: 'Álvaro' },
      { name: 'Zeca' },
      { name: 'item 10' },
      { name: 'item 2' },
    ];

    const sorted = sortRows(rows, 'name', false).map((r) => r.name);

    expect(sorted.indexOf('Álvaro')).toBeLessThan(sorted.indexOf('Beto'));
    expect(sorted.indexOf('item 2')).toBeLessThan(sorted.indexOf('item 10'));
  });

  it('lê campos aninhados e campos calculados', () => {
    const rows = [
      { name: 'b', owner: { name: 'Carlos' } },
      { name: 'a', owner: { name: 'Ana' } },
    ];

    expect(sortRows(rows, 'owner', false).map((r) => r.owner.name)).toEqual([
      'Ana',
      'Carlos',
    ]);
    expect(sortRows(rows, 'upper', false).map((r) => r.name)).toEqual([
      'a',
      'b',
    ]);
  });

  it('coloca valores vazios no fim ao ordenar de forma crescente', () => {
    const rows = [
      { value: null },
      { value: 5 },
      { value: undefined },
      { value: 1 },
    ];

    const sorted = sortRows(rows, 'value', false).map((r) => r.value);

    expect(sorted.slice(0, 2)).toEqual([1, 5]);
  });

  it('não altera a lista original', () => {
    const rows = [{ value: 3 }, { value: 1 }];

    sortRows(rows, 'value', false);

    expect(rows.map((r) => r.value)).toEqual([3, 1]);
  });

  it('devolve a lista como está quando a coluna é desconhecida ou vazia', () => {
    const rows = [{ value: 3 }, { value: 1 }];

    expect(sortRows(rows, 'inexistente', false)).toBe(rows);
    expect(sortRows(rows, '', false)).toBe(rows);
  });
});
