import { describe, expect, it } from 'vitest';
import { formatCurrencyBRL } from './formatCurrencyBRL';

describe('formatCurrencyBRL', () => {
  it('formata zero como R$ 0,00', () => {
    expect(formatCurrencyBRL(0)).toBe('R$ 0,00');
    expect(formatCurrencyBRL('0')).toBe('R$ 0,00');
  });

  it('usa vírgula nos centavos e ponto nos milhares', () => {
    expect(formatCurrencyBRL(1234.5)).toBe('R$ 1.234,50');
    expect(formatCurrencyBRL(1234567.891)).toBe('R$ 1.234.567,89');
    expect(formatCurrencyBRL(10)).toBe('R$ 10,00');
  });

  it('aceita números em texto', () => {
    expect(formatCurrencyBRL('99.9')).toBe('R$ 99,90');
  });

  it('mantém o sinal de valores negativos', () => {
    expect(formatCurrencyBRL(-1234.5)).toBe('R$ -1.234,50');
  });

  it('devolve R$ 0,00 quando o valor não é numérico', () => {
    expect(formatCurrencyBRL('abc')).toBe('R$ 0,00');
    expect(formatCurrencyBRL('')).toBe('R$ 0,00');
  });
});
