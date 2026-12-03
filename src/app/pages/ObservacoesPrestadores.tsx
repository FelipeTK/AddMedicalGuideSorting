import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, History, Plus, Search } from "lucide-react";
import {
  GmBtn,
  GmField,
  GmHelp,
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

const HIST_KEY = "historico-observacao-guia-medico";

type Observacao = {
  codigo: number;
  descricao: string;
  status: "A" | "I";
  vinculos: number;
};

const MOCK: Observacao[] = [
  { codigo: 1, descricao: "Atendimento preferencial", status: "A", vinculos: 2 },
  { codigo: 2, descricao: "Horário estendido", status: "A", vinculos: 0 },
  { codigo: 3, descricao: "Exames no local", status: "I", vinculos: 1 },
];

export function ObservacoesPrestadores() {
  const [lista, setLista] = useState<Observacao[]>(MOCK);
  const [seq, setSeq] = useState(4);
  const [busca, setBusca] = useState("");
  const [filtroDesc, setFiltroDesc] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [pesquisou, setPesquisou] = useState(false);
  const [filtroAvOpen, setFiltroAvOpen] = useState(false);
  const [cadOpen, setCadOpen] = useState(false);
  const [editando, setEditando] = useState<Observacao | null>(null);
  const [formDesc, setFormDesc] = useState("");
  const [formStatus, setFormStatus] = useState<"A" | "I">("A");
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const filtradas = useMemo(() => {
    if (!pesquisou) return [];
    return lista.filter((o) => {
      const termo = (filtroDesc || busca).trim().toLowerCase();
      if (termo && !o.descricao.toLowerCase().includes(termo)) return false;
      if (filtroStatus && o.status !== filtroStatus) return false;
      return true;
    });
  }, [lista, pesquisou, busca, filtroDesc, filtroStatus]);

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
    setBusca("");
    setFiltroDesc("");
    setFiltroStatus("");
    setPesquisou(false);
  };

  const continuar = () => {
    if (!busca.trim() && !filtroDesc.trim() && !filtroStatus) {
      toast.error("Preencha pelo menos um campo para pesquisar.");
      return;
    }
    setPesquisou(true);
  };

  const salvar = () => {
    if (!formDesc.trim()) {
      toast.error("Informe a descrição.");
      return;
    }
    if (editando) {
      registrar(`Observação ${editando.codigo}`, editando.descricao, formDesc.trim());
      setLista((prev) =>
        prev.map((x) =>
          x.codigo === editando.codigo
            ? { ...x, descricao: formDesc.trim(), status: formStatus }
            : x
        )
      );
    } else {
      const codigo = seq;
      setSeq((n) => n + 1);
      setLista((prev) => [
        ...prev,
        { codigo, descricao: formDesc.trim(), status: formStatus, vinculos: 0 },
      ]);
      registrar(`Observação ${codigo}`, "", formDesc.trim());
    }
    setCadOpen(false);
    setPesquisou(true);
    toast.success("Observação salva com sucesso.");
  };

  return (
    <GmPage>
      <GmToolbar
        left={
          <>
            <GmBtn onClick={limpar}>
              <Eraser className="w-3.5 h-3.5" />
              Limpar
            </GmBtn>
            <GmBtn onClick={continuar}>Continuar</GmBtn>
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

      <GmSection title="Pesquisa e cadastro de observação">
        <div className="gm-toolbar-row">
          <div className="gm-busca-wrap">
            <div className="gm-busca-group">
              <span className="gm-field-addon">Buscar:</span>
              <input
                value={busca}
                placeholder="Selecione..."
                maxLength={120}
                onChange={(e) => setBusca(e.target.value)}
              />
              <GmBtn title="Filtro avançado" onClick={() => setFiltroAvOpen(true)}>
                <Search className="w-3.5 h-3.5" />
              </GmBtn>
            </div>
          </div>
          <GmBtn
            onClick={() => {
              setEditando(null);
              setFormDesc("");
              setFormStatus("A");
              setCadOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            Nova observação
          </GmBtn>
        </div>
        <GmHelp>
          Utilize o campo Buscar ou o filtro avançado e clique em Continuar para pesquisar.
        </GmHelp>
      </GmSection>

      <GmSection title="Observações cadastradas">
        {!pesquisou ? (
          <p className="gm-empty">Informe um filtro e clique em Continuar.</p>
        ) : (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Descrição</th>
                  <th>Status</th>
                  <th>Número de Vínculos</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="gm-empty">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  filtradas.map((o) => (
                    <tr key={o.codigo}>
                      <td>{o.codigo}</td>
                      <td>{o.descricao}</td>
                      <td>
                        <span className={o.status === "A" ? "gm-status-ativo" : "gm-status-inativo"}>
                          {o.status === "A" ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td>{o.vinculos}</td>
                      <td className="gm-actions">
                        <button
                          type="button"
                          className="gm-link"
                          onClick={() => {
                            setEditando(o);
                            setFormDesc(o.descricao);
                            setFormStatus(o.status);
                            setCadOpen(true);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="gm-link gm-link-danger"
                          onClick={() => {
                            if (o.vinculos > 0) {
                              toast.error("Não é possível excluir observação com vínculos.");
                              return;
                            }
                            setLista((prev) => prev.filter((x) => x.codigo !== o.codigo));
                            registrar(`Observação ${o.codigo}`, o.descricao, "");
                          }}
                        >
                          Excluir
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
        open={filtroAvOpen}
        onClose={() => setFiltroAvOpen(false)}
        title="Busca avançada"
        footer={
          <>
            <GmBtn
              onClick={() => {
                setBusca(filtroDesc);
                setFiltroAvOpen(false);
                setPesquisou(true);
              }}
            >
              Aplicar
            </GmBtn>
            <GmBtn onClick={() => setFiltroAvOpen(false)}>Fechar</GmBtn>
          </>
        }
      >
        <GmField label="Descrição" wide>
          <input value={filtroDesc} onChange={(e) => setFiltroDesc(e.target.value)} />
        </GmField>
        <GmField label="Status">
          <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
            <option value=""></option>
            <option value="A">Ativo</option>
            <option value="I">Inativo</option>
          </select>
        </GmField>
      </GmModal>

      <GmModal
        open={cadOpen}
        onClose={() => setCadOpen(false)}
        title={editando ? "Editar observação" : "Nova observação"}
        footer={
          <>
            <GmBtn onClick={salvar}>Salvar</GmBtn>
            <GmBtn onClick={() => setCadOpen(false)}>Voltar</GmBtn>
          </>
        }
      >
        <GmField label="Descrição" required wide>
          <input value={formDesc} maxLength={200} onChange={(e) => setFormDesc(e.target.value)} />
        </GmField>
        <GmField label="Status" required>
          <div className="gm-control-box">
            <label className="gm-radio-inline">
              <input
                type="radio"
                checked={formStatus === "A"}
                onChange={() => setFormStatus("A")}
              />{" "}
              Ativo
            </label>
            <label className="gm-radio-inline">
              <input
                type="radio"
                checked={formStatus === "I"}
                onChange={() => setFormStatus("I")}
              />{" "}
              Inativo
            </label>
          </div>
        </GmField>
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
