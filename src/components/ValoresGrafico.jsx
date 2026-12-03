export default function ValoresGrafico({ titulo, colunas, linhas }) {
  return (
    <details className="mt-3 min-w-0 text-sm">
      <summary className="cursor-pointer py-2 font-bold text-marca">Ver valores em tabela</summary>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <caption className="sr-only">{titulo}</caption>
          <thead><tr>{colunas.map(c => <th scope="col" className="p-2" key={c}>{c}</th>)}</tr></thead>
          <tbody>{linhas.map(([rotulo, ...valores], i) => (
            <tr key={i} className="border-t border-borda">
              <th scope="row" className="p-2">{rotulo}</th>
              {valores.map((v, j) => <td className="p-2 tabular-nums" key={j}>{v}</td>)}
            </tr>
          ))}</tbody>
        </table>
      </div>
    </details>
  )
}
