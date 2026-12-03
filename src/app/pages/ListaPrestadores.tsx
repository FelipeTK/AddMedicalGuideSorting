import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, Eye, History, Search } from "lucide-react";
import {
  GmBtn,
  GmField,
  GmHistoricoModal,
  GmModal,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
  gravarHistorico,
  lerHistorico,
  type HistoricoItem,
} from "../components/gm/GmPrimitives";

const HIST_KEY = "historico-lista-prestadores";

const UNIMEDS_MOCK: Record<string, { nome: string; uf: string }> = {
  "971": { nome: "Unimed Vitória", uf: "ES" },
  "972": { nome: "Unimed Vila Velha", uf: "ES" },
  "973": { nome: "Unimed Serra", uf: "ES" },
  "974": { nome: "Unimed Rio", uf: "RJ" },
  "975": { nome: "Unimed Belo Horizonte", uf: "MG" },
};

const PRESTADORES_LOOKUP: Record<string, { nome: string }> = {
  "1001": { nome: "Hospital Santa Maria Ltda" },
  "1002": { nome: "Clínica Ortopédica Central" },
  "1003": { nome: "Dr. João Silva" },
  "1004": { nome: "Dra. Maria Oliveira" },
};

const OPCOES_UF = [
  { value: "", label: "" },
  { value: "ES", label: "ES" },
  { value: "RJ", label: "RJ" },
  { value: "MG", label: "MG" },
  { value: "SP", label: "SP" },
];

const OPCOES_SITUACAO = [
  { value: "", label: "" },
  { value: "A", label: "Ativo" },
  { value: "I", label: "Inativo" },
  { value: "S", label: "Suspenso" },
];

type PrestadorLista = {
  id: string;
  codPrestador: string;
  nome: string;
  cnpjCpf: string;
  codUnimed: string;
  nomeUnimed: string;
  uf: string;
  tipoPrestador: string;
  situacao: string;
  estabelecimento: string;
  rede: string;
  dtAtualizacaoPtu: string;
  excecoes: string;
};

const DADOS_MOCK: PrestadorLista[] = [
  {
    id: "1",
    codPrestador: "1001",
    nome: "Hospital Santa Maria Ltda",
    cnpjCpf: "12.345.678/0001-90",
    codUnimed: "971",
    nomeUnimed: "Unimed Vitória",
    uf: "ES",
    tipoPrestador: "Hospital",
    situacao: "A",
    estabelecimento: "Hospital Geral",
    rede: "Basica",
    dtAtualizacaoPtu: "15/08/2026 14:32",
    excecoes: "Sim",
  },
  {
    id: "2",
    codPrestador: "1002",
    nome: "Clínica Ortopédica Central",
    cnpjCpf: "98.765.432/0001-10",
    codUnimed: "974",
    nomeUnimed: "Unimed Rio",
    uf: "RJ",
    tipoPrestador: "Clínica",
    situacao: "A",
    estabelecimento: "Ambulatorial",
    rede: "Especial",
    dtAtualizacaoPtu: "10/08/2026 09:15",
    excecoes: "Não",
  },
  {
    id: "3",
    codPrestador: "1003",
    nome: "Dr. João Silva",
    cnpjCpf: "111.222.333-44",
    codUnimed: "971",
    nomeUnimed: "Unimed Vitória",
    uf: "ES",
    tipoPrestador: "Médico",
    situacao: "S",
    estabelecimento: "Consultório",
    rede: "Master",
    dtAtualizacaoPtu: "01/08/2026 11:00",
    excecoes: "Sim",
  },
  {
    id: "4",
    codPrestador: "1004",
    nome: "Dra. Maria Oliveira",
    cnpjCpf: "555.666.777-88",
    codUnimed: "975",
    nomeUnimed: "Unimed Belo Horizonte",
    uf: "MG",
    tipoPrestador: "Médico",
    situacao: "I",
    estabelecimento: "Consultório",
    rede: "Basica",
    dtAtualizacaoPtu: "28/07/2026 16:45",
    excecoes: "Não",
  },
];

const lookupInput: React.CSSProperties = {
  width: 80,
  minWidth: 80,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "3px 0 0 3px",
  boxSizing: "border-box",
  flexShrink: 0,
};

const lookupBtn: React.CSSProperties = {
  width: 28,
  height: 28,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  border: "1px solid #ccc",
  borderLeft: 0,
  background: "#f5f5f5",
  cursor: "pointer",
  flexShrink: 0,
};

const lookupNome: React.CSSProperties = {
  flex: 1,
  minWidth: 180,
  height: 28,
  padding: "3px 8px",
  fontSize: 12,
  border: "1px solid #ccc",
  borderRadius: "0 3px 3px 0",
  boxSizing: "border-box",
  background: "#eee",
};

function labelSituacao(v: string) {
  return OPCOES_SITUACAO.find((o) => o.value === v)?.label ?? v;
}

function CodNomeLookup({
  label,
  codigo,
  nome,
  onCodigoChange,
  onBuscar,
}: {
  label: string;
  codigo: string;
  nome: string;
  onCodigoChange: (v: string) => void;
  onBuscar: () => void;
}) {
  return (
    <GmField label={label} wide>
      <div className="gm-field-control" style={{ display: "flex", width: "100%", minWidth: 360 }}>
        <input
          type="text"
          value={codigo}
          maxLength={20}
          placeholder="Código"
          style={lookupInput}
          onChange={(e) => onCodigoChange(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && onBuscar()}
        />
        <button type="button" onClick={onBuscar} title={`Buscar ${label.toLowerCase()}`} style={lookupBtn}>
          <Search size={13} />
        </button>
        <input
          type="text"
          value={nome}
          readOnly
          placeholder="Preenchido automaticamente"
          style={lookupNome}
        />
      </div>
    </GmField>
  );
}

export function ListaPrestadores() {
  const [tipoPrestador, setTipoPrestador] = useState("");
  const [codUnimed, setCodUnimed] = useState("");
  const [nomeUnimed, setNomeUnimed] = useState("");
  const [codPrestador, setCodPrestador] = useState("");
  const [nomePrestador, setNomePrestador] = useState("");
  const [cnpjCpf, setCnpjCpf] = useState("");
  const [uf, setUf] = useState("");
  const [situacao, setSituacao] = useState("");
  const [pesquisou, setPesquisou] = useState(false);

  const [popupUnimedOpen, setPopupUnimedOpen] = useState(false);
  const [popupPrestadorOpen, setPopupPrestadorOpen] = useState(false);
  const [detalheOpen, setDetalheOpen] = useState(false);
  const [detalhe, setDetalhe] = useState<PrestadorLista | null>(null);

  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const registrar = (campo: string, ant: string, novo: string) => {
    gravarHistorico(HIST_KEY, [
      {
        id: `${Date.now()}-${campo}`,
        dataHora: formatarDataHora(),
        usuario: "Administrador do Sistema",
        campo,
        valorAnterior: ant,
        valorAtual: novo,
      },
    ]);
  };

  const limpar = () => {
    setTipoPrestador("");
    setCodUnimed("");
    setNomeUnimed("");
    setCodPrestador("");
    setNomePrestador("");
    setCnpjCpf("");
    setUf("");
    setSituacao("");
    setPesquisou(false);
  };

  const pesquisar = () => {
    setPesquisou(true);
    registrar("Pesquisa lista prestadores", "", "Executada");
  };

  const normalizarDoc = (v: string) => v.replace(/\D/g, "");

  const resultados = useMemo(() => {
    if (!pesquisou) return [];
    return DADOS_MOCK.filter((item) => {
      if (tipoPrestador.trim() && !item.tipoPrestador.toLowerCase().includes(tipoPrestador.trim().toLowerCase())) {
        return false;
      }
      if (codUnimed.trim() && item.codUnimed !== codUnimed.trim()) return false;
      if (codPrestador.trim() && item.codPrestador !== codPrestador.trim()) return false;
      if (cnpjCpf.trim()) {
        const doc = normalizarDoc(cnpjCpf);
        if (normalizarDoc(item.cnpjCpf) !== doc && !item.cnpjCpf.includes(cnpjCpf.trim())) return false;
      }
      if (uf && item.uf !== uf) return false;
      if (situacao && item.situacao !== situacao) return false;
      return true;
    });
  }, [pesquisou, tipoPrestador, codUnimed, codPrestador, cnpjCpf, uf, situacao]);

  const selecionarUnimed = (cod: string) => {
    const found = UNIMEDS_MOCK[cod];
    if (!found) {
      toast.error("Unimed não encontrada.");
      return;
    }
    setCodUnimed(cod);
    setNomeUnimed(found.nome);
    setPopupUnimedOpen(false);
  };

  const selecionarPrestador = (cod: string) => {
    const found = PRESTADORES_LOOKUP[cod];
    if (!found) {
      toast.error("Prestador não encontrado.");
      return;
    }
    setCodPrestador(cod);
    setNomePrestador(found.nome);
    setPopupPrestadorOpen(false);
  };

  const visualizar = (item: PrestadorLista) => {
    setDetalhe(item);
    setDetalheOpen(true);
  };

  return (
    <GmPage>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Rede Indireta &gt;{" "}
        <strong style={{ color: "#333" }}>Lista de Prestadores</strong>
      </div>

      <GmToolbar
        left={
          <>
            <GmBtn onClick={limpar}>
              <Eraser className="w-3.5 h-3.5" />
              Limpar
            </GmBtn>
            <GmBtn onClick={pesquisar}>Continuar</GmBtn>
          </>
        }
        right={
          <GmBtn
            onClick={() => {
              setHistorico(lerHistorico(HIST_KEY).slice(0, 30));
              setHistOpen(true);
            }}
          >
            <History className="w-3.5 h-3.5" />
            Histórico
          </GmBtn>
        }
      />

      <GmSection title="Buscar Prestador">
        <div className="gm-row">
          <div className="gm-col-6">
            <GmField label="Tipo Prestador">
              <input
                type="text"
                value={tipoPrestador}
                maxLength={50}
                onChange={(e) => setTipoPrestador(e.target.value)}
              />
            </GmField>
          </div>
          <div className="gm-col-6">
            <CodNomeLookup
              label="Unimed"
              codigo={codUnimed}
              nome={nomeUnimed}
              onCodigoChange={(v) => {
                setCodUnimed(v);
                setNomeUnimed("");
              }}
              onBuscar={() => setPopupUnimedOpen(true)}
            />
          </div>
        </div>

        <div className="gm-row">
          <div className="gm-col-6">
            <CodNomeLookup
              label="Prestador"
              codigo={codPrestador}
              nome={nomePrestador}
              onCodigoChange={(v) => {
                setCodPrestador(v);
                setNomePrestador("");
              }}
              onBuscar={() => setPopupPrestadorOpen(true)}
            />
          </div>
          <div className="gm-col-6">
            <GmField label="CNPJ/CPF">
              <input
                type="text"
                value={cnpjCpf}
                maxLength={20}
                onChange={(e) => setCnpjCpf(e.target.value)}
              />
            </GmField>
          </div>
        </div>

        <div className="gm-row">
          <div className="gm-col-6">
            <GmField label="UF">
              <select value={uf} onChange={(e) => setUf(e.target.value)} style={{ width: 80, minWidth: 80 }}>
                {OPCOES_UF.map((o) => (
                  <option key={o.value || "uf-vazio"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </GmField>
          </div>
          <div className="gm-col-6">
            <GmField label="Situação Prestador">
              <select value={situacao} onChange={(e) => setSituacao(e.target.value)}>
                {OPCOES_SITUACAO.map((o) => (
                  <option key={o.value || "sit-vazio"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </GmField>
          </div>
        </div>
      </GmSection>

      <GmSection title="Resultado da Pesquisa">
        {!pesquisou ? (
          <p className="gm-empty">Informe os filtros e clique em Continuar.</p>
        ) : (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CNPJ/CPF</th>
                  <th>Unimed</th>
                  <th>Situação</th>
                  <th>Estabelecimento</th>
                  <th>Rede</th>
                  <th>Dt. Atualização do PTU</th>
                  <th>Exceções</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {resultados.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="gm-empty">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  resultados.map((item) => (
                    <tr key={item.id}>
                      <td>{item.nome}</td>
                      <td>{item.cnpjCpf}</td>
                      <td>
                        {item.codUnimed} - {item.nomeUnimed}
                      </td>
                      <td>{labelSituacao(item.situacao)}</td>
                      <td>{item.estabelecimento}</td>
                      <td>{item.rede}</td>
                      <td>{item.dtAtualizacaoPtu}</td>
                      <td>{item.excecoes}</td>
                      <td className="gm-actions">
                        <button
                          type="button"
                          title="Visualizar"
                          onClick={() => visualizar(item)}
                          style={{ border: "none", background: "transparent", cursor: "pointer", color: "#007f87" }}
                        >
                          <Eye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </GmSection>

      <GmModal
        open={popupUnimedOpen}
        onClose={() => setPopupUnimedOpen(false)}
        title="Selecionar Unimed"
        footer={<GmBtn onClick={() => setPopupUnimedOpen(false)}>Fechar</GmBtn>}
      >
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>UF</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(UNIMEDS_MOCK).map(([cod, info]) => (
                <tr key={cod}>
                  <td>{cod}</td>
                  <td>{info.nome}</td>
                  <td>{info.uf}</td>
                  <td>
                    <button type="button" className="gm-link" onClick={() => selecionarUnimed(cod)}>
                      Selecionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GmModal>

      <GmModal
        open={popupPrestadorOpen}
        onClose={() => setPopupPrestadorOpen(false)}
        title="Selecionar prestador"
        footer={<GmBtn onClick={() => setPopupPrestadorOpen(false)}>Fechar</GmBtn>}
      >
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nome</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(PRESTADORES_LOOKUP).map(([cod, info]) => (
                <tr key={cod}>
                  <td>{cod}</td>
                  <td>{info.nome}</td>
                  <td>
                    <button type="button" className="gm-link" onClick={() => selecionarPrestador(cod)}>
                      Selecionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GmModal>

      <GmModal
        open={detalheOpen}
        onClose={() => setDetalheOpen(false)}
        title="Visualizar prestador"
        large
        footer={<GmBtn onClick={() => setDetalheOpen(false)}>Fechar</GmBtn>}
      >
        {detalhe && (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <tbody>
                <tr>
                  <th>Nome</th>
                  <td>{detalhe.nome}</td>
                </tr>
                <tr>
                  <th>CNPJ/CPF</th>
                  <td>{detalhe.cnpjCpf}</td>
                </tr>
                <tr>
                  <th>Unimed</th>
                  <td>
                    {detalhe.codUnimed} - {detalhe.nomeUnimed}
                  </td>
                </tr>
                <tr>
                  <th>Tipo Prestador</th>
                  <td>{detalhe.tipoPrestador}</td>
                </tr>
                <tr>
                  <th>Situação</th>
                  <td>{labelSituacao(detalhe.situacao)}</td>
                </tr>
                <tr>
                  <th>Estabelecimento</th>
                  <td>{detalhe.estabelecimento}</td>
                </tr>
                <tr>
                  <th>Rede</th>
                  <td>{detalhe.rede}</td>
                </tr>
                <tr>
                  <th>Dt. Atualização do PTU</th>
                  <td>{detalhe.dtAtualizacaoPtu}</td>
                </tr>
                <tr>
                  <th>Exceções</th>
                  <td>{detalhe.excecoes}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </GmModal>

      <GmHistoricoModal
        open={histOpen}
        onClose={() => setHistOpen(false)}
        itens={historico}
        legenda="Até 30 registros mais recentes na auditoria."
      />
    </GmPage>
  );
}
