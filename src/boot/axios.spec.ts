import { createPinia, setActivePinia } from 'pinia';
import {
  AxiosError,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import bootAxios, { api } from 'src/boot/axios';
import { useAuthStore } from 'src/stores/auth-store';

type BootArgs = Parameters<typeof bootAxios>[0];

const respondWith =
  (status: number, data: unknown): AxiosAdapter =>
  (config: InternalAxiosRequestConfig) =>
    new Promise((resolve, reject) => {
      const response = { data, status, statusText: '', headers: {}, config };
      if (status >= 200 && status < 300) {
        resolve(response);
      } else {
        reject(
          new AxiosError(
            `status ${status}`,
            'ERR_BAD_REQUEST',
            config,
            null,
            response
          )
        );
      }
    });

describe('boot/axios', () => {
  const router = { push: vi.fn().mockResolvedValue(undefined) };

  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
    router.push.mockClear();
    api.interceptors.request.clear();
    api.interceptors.response.clear();
    bootAxios({
      app: { config: { globalProperties: {} } },
      router,
    } as unknown as BootArgs);
  });

  it('envia o token no cabeçalho Authorization', async () => {
    useAuthStore().setToken('abc123');
    const adapter = vi.fn(respondWith(200, {}));
    api.defaults.adapter = adapter;

    await api.get('/qualquer');

    const sent = adapter.mock.calls[0][0] as InternalAxiosRequestConfig;
    expect(sent.headers.get('Authorization')).toBe('Bearer abc123');
  });

  it('faz logout e volta para a raiz quando o token expirou (401 Unauthenticated.)', async () => {
    const store = useAuthStore();
    store.setToken('expirado');
    api.defaults.adapter = respondWith(401, { message: 'Unauthenticated.' });

    await expect(api.get('/qualquer')).rejects.toBeInstanceOf(AxiosError);

    expect(store.token).toBeNull();
    expect(router.push).toHaveBeenCalledWith('/');
  });

  it('não faz logout para um 401 com outra mensagem', async () => {
    const store = useAuthStore();
    store.setToken('valido');
    api.defaults.adapter = respondWith(401, {
      message: 'Credenciais não constam em nosso registro.',
    });

    await expect(api.get('/qualquer')).rejects.toBeInstanceOf(AxiosError);

    expect(store.token).toBe('valido');
    expect(router.push).not.toHaveBeenCalled();
  });

  it('não faz logout para erros 500', async () => {
    const store = useAuthStore();
    store.setToken('valido');
    api.defaults.adapter = respondWith(500, { message: 'Erro' });

    await expect(api.get('/qualquer')).rejects.toBeInstanceOf(AxiosError);

    expect(store.token).toBe('valido');
    expect(router.push).not.toHaveBeenCalled();
  });
});
