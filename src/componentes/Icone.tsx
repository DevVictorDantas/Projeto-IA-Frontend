// Ícones de traço do protótipo (docs/prototipo.html, ICONES), mais os das telas do administrador.
const CAMINHOS = {
  marca: <><path d="M20 11a8 8 0 0 0-14.5-4.5" /><path d="M5 3v4h4" /><path d="M4 13a8 8 0 0 0 14.5 4.5" /><path d="M19 21v-4h-4" /></>,
  inicio: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M10 20v-5h4v5" /></>,
  objetos: <><path d="M21 8 12 3 3 8v8l9 5 9-5V8Z" /><path d="m3 8 9 5 9-5" /><path d="M12 13v8" /></>,
  contatos: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" /><path d="M18 14.8c1.9.7 3.1 2.4 3.5 5.2" /></>,
  emprestimos: <><path d="M4 8h13" /><path d="m13 4 4 4-4 4" /><path d="M20 16H7" /><path d="m11 12-4 4 4 4" /></>,
  config: <><path d="M4 6h10M4 12h4M12 12h8M4 18h12" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>,
  contas: <><circle cx="10" cy="8" r="3.5" /><path d="M3.5 20c.6-3.6 3.3-5.5 6.5-5.5 1.4 0 2.7.4 3.8 1.1" /><path d="M18 14v6M15 17h6" /></>,
  permissoes: <><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" /><path d="m8.8 12 2.2 2.2 4.2-4.4" /></>,
  // "Peguei emprestado": caixa de entrada com a seta chegando
  pegueiEmprestado: <><path d="M12 3v9" /><path d="m8 8 4 4 4-4" /><path d="M3 13h5l1.5 3h5l1.5-3h5" /><path d="M3 13v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6" /></>,
  sair: <><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="m10 16-4-4 4-4" /><path d="M6 12h10" /></>,
  mais: <path d="M12 5v14M5 12h14" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  fechar: <path d="M6 6l12 12M18 6 6 18" />,
  voltar: <path d="m15 6-6 6 6 6" />,
  seta: <path d="m9 6 6 6-6 6" />,  // aponta para a direita; girada quando o item está ampliado
  busca: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  relogio: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  calendario: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  // categorias do objeto (quadro da foto, RN79)
  disco: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /><path d="M7.5 9a5 5 0 0 1 3-2.6" /></>,
  controle: <><path d="M7 7h10a5 5 0 0 1 4.8 6.4l-1 3.4a2.4 2.4 0 0 1-4.3.6L15 15H9l-1.5 2.4a2.4 2.4 0 0 1-4.3-.6l-1-3.4A5 5 0 0 1 7 7Z" /><path d="M8 10v3M6.5 11.5h3" /><circle cx="16" cy="11" r=".6" /><circle cx="17.5" cy="12.5" r=".6" /></>,
  livro: <><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15Z" /><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19" /><path d="M9 7h6" /></>,
  dado: <><rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="9" cy="9" r="1" /><circle cx="15" cy="15" r="1" /><circle cx="15" cy="9" r="1" /><circle cx="9" cy="15" r="1" /></>,
  ferramenta: <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />,
  local: <><path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  // visual (cabeçalhos, indicadores, estados vazios, alternar grade/lista)
  alerta: <><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4" /><circle cx="12" cy="17" r=".6" /></>,
  mao: <><path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11" /><path d="M11 10.5V4.5a1.5 1.5 0 0 1 3 0v6" /><path d="M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5a6 6 0 0 1-4.9-2.6L3.3 15a1.5 1.5 0 0 1 2.4-1.8L8 15.5" /></>,
  grade: <><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></>,
  lista: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  // "Sobre": letra i num círculo
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="7.5" r=".6" /></>,
  comunidade: <><path d="M3 21V10l5-3 5 3v11" /><path d="M13 21V6l4-3 4 3v15" /><path d="M2 21h20" /><path d="M6 13h4M6 17h4M16 9h2M16 13h2M16 17h2" /></>,
}

export type NomeIcone = keyof typeof CAMINHOS

export function Icone({ nome }: { nome: NomeIcone }) {
  return (
    <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
      {CAMINHOS[nome]}
    </svg>
  )
}

export function Marca() {
  return (
    <div className="marca">
      <span className="selo"><Icone nome="marca" /></span>
      <span className="nome">Empresta <span className="ai">Aí</span></span>
    </div>
  )
}
