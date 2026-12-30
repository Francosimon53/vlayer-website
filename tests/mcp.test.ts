import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { POST } from '@/app/mcp/route';

async function call(method: string, params?: unknown) {
  const response = await POST(
    new NextRequest('https://vlayer.app/mcp', {
      method: 'POST',
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    }),
  );
  return (await response.json()) as {
    result: { isError?: boolean; content: { text: string }[]; tools: { name: string; description: string; inputSchema: unknown }[] };
  };
}

describe('La herramienta en línea no inventa notas', () => {
  it('no pone nota a un repositorio que no ha leído', async () => {
    const { result } = await call('tools/call', {
      name: 'get_compliance_score',
      arguments: { repo_url: 'https://github.com/example/clinic' },
    });
    expect(result.isError).toBe(true);
    expect(result.content[0].text).not.toMatch(/\d+\s*\/\s*100/);
    expect(result.content[0].text).toMatch(/code_snippet/);
  });

  it('no ofrece revisar un repositorio por su dirección', async () => {
    const { result } = await call('tools/list');
    const tool = result.tools.find(({ name }) => name === 'get_compliance_score');
    expect(JSON.stringify(tool)).not.toMatch(/repo/i);
  });

  it('sigue poniendo nota al código que sí lee', async () => {
    const { result } = await call('tools/call', {
      name: 'get_compliance_score',
      arguments: { code_snippet: "console.log('patient', patient.ssn)" },
    });
    expect(result.isError).toBeUndefined();
    expect(result.content[0].text).toMatch(/\d+\/100/);
  });
});
