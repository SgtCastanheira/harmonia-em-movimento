import tls from 'node:tls';
import { expect, test } from '@playwright/test';

// Uma única conexão TLS ao endereço do site publicado, para conferir certificado e protocolo.
test.describe('Conexão segura (TLS)', () => {
  test.skip(({ baseURL }) => ['localhost', '127.0.0.1'].includes(new URL(baseURL!).hostname), 'só faz sentido no site publicado (o servidor local não usa HTTPS)');

  test('o certificado é válido para o endereço, não vence nos próximos 14 dias e o protocolo é TLS 1.2 ou superior', async ({ baseURL }) => {
    const { hostname } = new URL(baseURL!);
    const { certificado, protocolo, autorizado } = await new Promise<{ certificado: tls.PeerCertificate; protocolo: string | null; autorizado: boolean }>((resolve, reject) => {
      const s = tls.connect({ host: hostname, port: 443, servername: hostname, rejectUnauthorized: false }, () => {
        const resultado = { certificado: s.getPeerCertificate(), protocolo: s.getProtocol(), autorizado: s.authorized };
        s.end();
        resolve(resultado);
      });
      s.setTimeout(15000, () => {
        s.destroy();
        reject(new Error('tempo esgotado na conexão TLS'));
      });
      s.on('error', reject);
    });

    expect(autorizado, 'a cadeia de certificados é confiável').toBe(true);
    expect(tls.checkServerIdentity(hostname, certificado), 'o certificado vale para o endereço do site').toBeUndefined();
    const diasRestantes = (new Date(certificado.valid_to).getTime() - Date.now()) / 86_400_000;
    expect(diasRestantes, 'dias até o certificado vencer').toBeGreaterThan(14);
    expect(['TLSv1.2', 'TLSv1.3']).toContain(protocolo);
  });
});
