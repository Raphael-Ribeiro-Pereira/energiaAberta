const luz = ['Luz do teto', 10, 180]
export const comodos = [
  { nome: 'Quarto infantil', icone: '🧸', aparelhos: [['Videogame',180,90],['TV',80,90],['Ar-condicionado',900,240],['Abajur',6,40],['Luz noturna',1,480],luz] },
  { nome: 'Suíte', icone: '🛏️', aparelhos: [['Ar-condicionado',900,240],['TV',80,60],['Abajur esquerdo',6,40],['Abajur direito',6,40],['Espelho LED',15,20],luz] },
  { nome: 'Banheiro', icone: '🚿', aparelhos: [['Chuveiro',5500,24,8],['Torneira elétrica',4000,5,2],['Aquecedor de ambiente',1500,15,15],luz] },
  { nome: 'Cozinha', icone: '🍳', aparelhos: [['Geladeira',120,480],['Cooktop · uma boca',1500,40,30],['Micro-ondas',1300,8,3],['Air fryer',1500,20,20],['Forno elétrico',1800,20,40],['Defumador elétrico',800,10,60],luz] },
  { nome: 'Sala', icone: '🛋️', aparelhos: [['TV',100,150],luz] },
]
export const aparelhos = comodos.flatMap(({ aparelhos }, comodo) =>
  aparelhos.map(([nome, watts, minutosDia, sessao], indice) => ({
    id: comodo + '-' + indice, comodo, nome, watts, minutosDia, sessao,
    automatico: nome === 'Geladeira',
  })),
)
export const tarifa = 1
export function consumoDaSessao(estado) {
  const porId = new Map(estado.aparelhos.map(item => [item.id, item]))
  const itens = aparelhos.map(aparelho => ({ ...aparelho, ...porId.get(aparelho.id) }))
  const ligados = itens.filter(item => item.ativo)
  const kwh = itens.reduce((total, item) => total + item.kwh, 0)
  return { itens, ligados, kwh, custo: kwh * tarifa, watts: ligados.reduce((total, item) => total + item.watts, 0) }
}
// Oito minutos de compressor a cada 24 minutos simulados.
export function minutosGeladeira(minuto) {
  return Math.floor(minuto / 24) * 8 + Math.min(minuto % 24, 8)
}
export function mesSimulado(cenario) {
  const foraDePonta = cenario === 'fora' ? 0.95 : 0.70
  const custoKwh = 0.8 * foraDePonta + 1.45 * (1 - foraDePonta)
  const porAparelho = aparelhos.map(a => {
    const fator = a.automatico ? 1 : { habitual: 1, intenso: 1.6, economico: 0.65 }[cenario] ?? 1
    const kwh = a.watts * Math.min(a.minutosDia * fator, 1440) * 30 / 60000
    return { ...a, kwh, custo: kwh * custoKwh }
  })
  const kwh = porAparelho.reduce((total, a) => total + a.kwh, 0)
  return { kwh, custo: kwh * custoKwh, foraDePonta, porAparelho }
}
