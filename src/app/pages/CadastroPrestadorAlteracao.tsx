import { useState } from "react";
import { Search } from "lucide-react";
import {
  GmBtn,
  GmPage,
  GmSection,
  GmToolbar,
} from "../components/gm/GmPrimitives";
import { AlteracaoPrestadorModal } from "../components/AlteracaoPrestadorModal";

type Prestador = {
  codigo: string;
  nome: string;
  operadora: string;
  situacao: string;
  vinculacao: string;
};

const PRESTADORES_MOCK: Prestador[] = [
  {
    codigo: "002566443",
    nome: "Clinica de Fraturas e Ortopedia Artur Alvim",
    operadora: "1 - CNU V12",
    situacao: "Ativo",
    vinculacao: "Credenciado",
  },
  {
    codigo: "001234567",
    nome: "Hospital São Lucas",
    operadora: "1 - CNU V12",
    situacao: "Ativo",
    vinculacao: "Cooperado",
  },
  {
    codigo: "003456789",
    nome: "Clínica Médica Central",
    operadora: "1 - CNU V12",
    situacao: "Inativo",
    vinculacao: "Credenciado",
  },
];

export function CadastroPrestadorAlteracao() {
  const [codBusca, setCodBusca] = useState("");
  const [nomeBusca, setNomeBusca] = useState("");
  const [resultados, setResultados] = useState<Prestador[]>([]);
  const [buscou, setBuscou] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [prestadorSelecionado, setPrestadorSelecionado] = useState<Prestador | null>(null);

  const buscar = () => {
    const filtrados = PRESTADORES_MOCK.filter((p) => {
      const matchCod = !codBusca || p.codigo.includes(codBusca);
      const matchNome = !nomeBusca || p.nome.toLowerCase().includes(nomeBusca.toLowerCase());
      return matchCod && matchNome;
    });
    setResultados(filtrados);
    setBuscou(true);
  };

  const limpar = () => {
    setCodBusca("");
    setNomeBusca("");
    setResultados([]);
    setBuscou(false);
  };

  const abrirAlteracao = (p: Prestador) => {
    setPrestadorSelecionado(p);
    setModalOpen(true);
  };

  return (
    <GmPage>
      <GmToolbar
        left={
          <>
            <GmBtn onClick={buscar} title="Pesquisar">
              <Search className="w-3.5 h-3.5" />
              Pesquisar
            </GmBtn>
            <GmBtn onClick={limpar} title="Limpar">
              Limpar
            </GmBtn>
          </>
        }
      />

      <GmSection title="Pesquisa de Prestador">
        <div className="gm-row" style={{ flexWrap: "wrap", gap: 12, alignItems: "flex-start" }}>
          <div className="gm-field">
            <span className="gm-field-addon">Código:</span>
            <div className="gm-field-control">
              <input
                type="text"
                value={codBusca}
                onChange={(e) => setCodBusca(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()}
                placeholder="Código do prestador"
              />
            </div>
          </div>
          <div className="gm-field gm-field-wide">
            <span className="gm-field-addon">Nome:</span>
            <div className="gm-field-control">
              <input
                type="text"
                value={nomeBusca}
                onChange={(e) => setNomeBusca(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buscar()}
                placeholder="Nome do prestador"
              />
            </div>
          </div>
        </div>
      </GmSection>

      {buscou && (
        <GmSection title="Resultado da Pesquisa">
          {resultados.length === 0 ? (
            <p className="gm-empty">Nenhum prestador encontrado com os filtros informados.</p>
          ) : (
            <div className="gm-table-wrap">
              <table className="gm-table">
                <thead>
                  <tr>
                    <th>Código</th>
                    <th>Nome</th>
                    <th>Operadora</th>
                    <th>Situação</th>
                    <th>Vinculação</th>
                    <th>Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {resultados.map((p) => (
                    <tr key={p.codigo}>
                      <td>{p.codigo}</td>
                      <td>{p.nome}</td>
                      <td>{p.operadora}</td>
                      <td>
                        <span className={p.situacao === "Ativo" ? "gm-status-ativo" : "gm-status-inativo"}>
                          {p.situacao}
                        </span>
                      </td>
                      <td>{p.vinculacao}</td>
                      <td className="gm-actions">
                        <button className="gm-link" onClick={() => abrirAlteracao(p)}>
                          Alterar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GmSection>
      )}

      {prestadorSelecionado && (
        <AlteracaoPrestadorModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          prestador={prestadorSelecionado}
        />
      )}
    </GmPage>
  );
}
