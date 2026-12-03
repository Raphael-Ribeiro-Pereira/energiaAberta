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
    return true
  } catch {
    return false // sem armazenamento: segue só em memória
  }
}

export function apagar(chave) {
  try {
    localStorage.removeItem(PREFIXO + chave)
  } catch {
    // idem
  }
}

// Reset da demonstração: os dados de "Minha casa" ficam (só saem por "Apagar meus dados")
export function limparTudo() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIXO) && k !== PREFIXO + 'casa')
      .forEach((k) => localStorage.removeItem(k))
  } catch {
    // idem
  }
}

const fallback = new Map()
export function chaveSessao(nome, valor) {
  try {
    if (valor === undefined) return sessionStorage.getItem(nome) ?? fallback.get(nome)
    sessionStorage.setItem(nome, valor)
  } catch { /* Usa a memória da aba quando o navegador restringe o armazenamento. */ }
  if (valor !== undefined) fallback.set(nome, valor)
  return fallback.get(nome)
}
