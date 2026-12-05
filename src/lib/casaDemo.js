// Casa de demonstração do controle remoto: simples e comum no Brasil (chuveiro elétrico, luz LED).
// [nome, watts, minutos de uso num dia típico]. Geladeira e freezer usam a potência média (o motor liga e desliga).
const luz = ['Luz LED', 9, 180]
export const comodos = [
  { nome: 'Sala', icone: '🛋️', aparelhos: [['TV', 100, 240], ['Luz LED', 9, 300]] },
  { nome: 'Cozinha', icone: '🍳', aparelhos: [['Geladeira', 50, 1440], ['Freezer', 45, 1440], ['Micro-ondas', 1300, 10], ['Forno elétrico', 1800, 20], ['Cooktop', 1500, 40], ['Luz LED', 9, 240]] },
  { nome: 'Quarto 1', icone: '🛏️', aparelhos: [['TV', 80, 120], luz] },
  { nome: 'Quarto 2', icone: '🛏️', aparelhos: [luz] },
  { nome: 'Banheiro 1', icone: '🚿', aparelhos: [['Chuveiro elétrico', 5500, 30], ['Luz LED', 9, 60]] },
  { nome: 'Banheiro 2', icone: '🚿', aparelhos: [['Chuveiro elétrico', 5500, 20], ['Luz LED', 9, 60]] },
]
// Ficam sempre ligados: a casa precisa deles para funcionar
const SEMPRE_LIGADOS = ['Geladeira', 'Freezer']
export const aparelhos = comodos.flatMap(({ aparelhos }, comodo) =>
  aparelhos.map(([nome, watts, minutosDia], indice) => ({
    id: comodo + '-' + indice, comodo, nome, watts, minutosDia,
    automatico: SEMPRE_LIGADOS.includes(nome),
  })),
)
// Uso rápido no celular: um toque usa o aparelho por esse tempo (e o tempo passa para a casa toda)
export const USOS = {
  'Chuveiro elétrico': ['Banho de 20 min', 20], Cooktop: ['Cozinhar 30 min', 30], 'Micro-ondas': ['Esquentar 5 min', 5],
  'Forno elétrico': ['Assar 40 min', 40], TV: ['2 h de TV', 120],
}
export const tarifa = 1
export function consumoDaSessao(estado) {
  const porId = new Map(estado.aparelhos.map(item => [item.id, item]))
  const itens = aparelhos.map(aparelho => ({ ...aparelho, ...porId.get(aparelho.id) }))
  const ligados = itens.filter(item => item.ativo)
  const kwh = itens.reduce((total, item) => total + item.kwh, 0)
  return { itens, ligados, kwh, custo: kwh * tarifa, watts: ligados.reduce((total, item) => total + item.watts, 0) }
}
// Mês típico desta casa (referência do relatório quando ainda não houve mês anterior)
export function mesSimulado() {
  const porAparelho = aparelhos.map(a => {
    const kwh = a.watts * a.minutosDia * 30 / 60000
    return { ...a, kwh, custo: kwh * tarifa }
  })
  const kwh = porAparelho.reduce((total, a) => total + a.kwh, 0)
  return { kwh, custo: kwh * tarifa, porAparelho }
}
