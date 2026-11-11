// Guarda preferências no navegador (localStorage).
// Tudo dentro de try/catch: em aba anônima ou com armazenamento bloqueado,
// o app continua funcionando normalmente, só não lembra das escolhas.
const PREFIXO = 'ea:'

export function ler(chave, padrao) {
  try {
    const valor = localStorage.getItem(PREFIXO + chave)
    return valor === null ? padrao : JSON.parse(valor)
  } catch {
    return padrao
  }
}

export function salvar(chave, valor) {
  try {
    localStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  } catch {
    // sem armazenamento: segue só em memória
  }
}

export function limparTudo() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIXO))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    // idem
  }
}
