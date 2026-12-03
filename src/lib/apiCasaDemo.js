export async function chamar(dados, signal) {
  const resposta = await fetch('/api/casa-demo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
    signal: signal ?? AbortSignal.timeout(6000),
  })
  const json = await resposta.json().catch(() => null)
  if (!resposta.ok || !json) {
    const erro = new Error(json?.erro ?? 'Servidor da demonstração indisponível. Use npm run celular na rede local.')
    erro.status = resposta.status
    throw erro
  }
  return json
}
