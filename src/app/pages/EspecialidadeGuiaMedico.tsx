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

const HIST_KEY = "historico-especialidade-guia-medico";

type Especialidade = {
  codigo: number;
  descricao: string;
  status: "A" | "I";
  vinculos: number;
  urgenciaEmergencia: boolean;
};

const MOCK: Especialidade[] = [
  { codigo: 1, descricao: "Cardiologia",   status: "A", vinculos: 5, urgenciaEmergencia: true  },
  { codigo: 2, descricao: "Ortopedia",     status: "A", vinculos: 3, urgenciaEmergencia: false },
  { codigo: 3, descricao: "Pediatria",     status: "A", vinculos: 0, urgenciaEmergencia: true  },
  { codigo: 4, descricao: "Dermatologia",  status: "A", vinculos: 0, urgenciaEmergencia: false },
  { codigo: 5, descricao: "Neurologia",    status: "I", vinculos: 0, urgenciaEmergencia: false },
];

export function EspecialidadeGuiaMedico() {
  const [lista, setLista] = useState<Especialidade[]>(MOCK);
  const [seq, setSeq] = useState(6);
  const [busca, setBusca] = useState("");
  const [filtroDesc, setFiltroDesc] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroVinculos, setFiltroVinculos] = useState("");
  const [filtroUrgEmer, setFiltroUrgEmer] = useState("");
  const [pesquisou, setPesquisou] = useState(false);
  const [filtroAvOpen, setFiltroAvOpen] = useState(false);
  const [cadOpen, setCadOpen] = useState(false);
  const [editando, setEditando] = useState<Especialidade | null>(null);
  const [formDesc, setFormDesc] = useState("");
  const [formStatus, setFormStatus] = useState<"A" | "I">("A");
  const [formUrgEmer, setFormUrgEmer] = useState(false);
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const filtradas = useMemo(() => {
    if (!pesquisou) return [];
    return lista.filter((e) => {
      const termo = (filtroDesc || busca).trim().toLowerCase();
      if (termo && !e.descricao.toLowerCase().includes(termo)) return false;
      if (filtroStatus && e.status !== filtroStatus) return false;
      if (filtroVinculos !== "" && String(e.vinculos) !== filtroVinculos.trim()) return false;
      if (filtroUrgEmer === "S" && !e.urgenciaEmergencia) return false;
      if (filtroUrgEmer === "N" && e.urgenciaEmergencia) return false;
      return true;
    });
  }, [lista, pesquisou, busca, filtroDesc, filtroStatus, filtroVinculos, filtroUrgEmer]);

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
    setFiltroVinculos("");
    setFiltroUrgEmer("");
    setPesquisou(false);
  };

  const continuar = () => {
    if (!busca.trim() && !filtroDesc.trim() && !filtroStatus && !filtroVinculos.trim() && !filtroUrgEmer) {
      toast.error("Preencha pelo menos um campo para pesquisar.");
      return;
    }
    setPesquisou(true);
  };

  const abrirNovo = () => {
    setEditando(null);
    setFormDesc("");
    setFormStatus("A");
    setFormUrgEmer(false);
    setCadOpen(true);
  };

  const abrirEditar = (e: Especialidade) => {
    setEditando(e);
    setFormDesc(e.descricao);
    setFormStatus(e.status);
    setFormUrgEmer(e.urgenciaEmergencia);
    setCadOpen(true);
  };

  const salvar = () => {
    if (!formDesc.trim()) {
      toast.error("Informe a descrição.");
      return;
    }
    if (editando) {
      registrar(`Especialidade ${editando.codigo}`, editando.descricao, formDesc.trim());
      if (editando.status !== formStatus) {
        registrar(
          `Status especialidade ${editando.codigo}`,
          editando.status === "A" ? "Ativo" : "Inativo",
          formStatus === "A" ? "Ativo" : "Inativo"
        );
      }
      if (editando.urgenciaEmergencia !== formUrgEmer) {
        registrar(
          `Urgência/Emergência especialidade ${editando.codigo}`,
          editando.urgenciaEmergencia ? "Sim" : "Não",
          formUrgEmer ? "Sim" : "Não"
        );
      }
      setLista((prev) =>
        prev.map((x) =>
          x.codigo === editando.codigo
            ? { ...x, descricao: formDesc.trim(), status: formStatus, urgenciaEmergencia: formUrgEmer }
            : x
        )
      );
    } else {
      const codigo = seq;
      setSeq((n) => n + 1);
      setLista((prev) => [
        ...prev,
        { codigo, descricao: formDesc.trim(), status: formStatus, vinculos: 0, urgenciaEmergencia: formUrgEmer },
      ]);
      registrar(`Especialidade ${codigo}`, "", formDesc.trim());
    }
    setCadOpen(false);
    setPesquisou(true);
    toast.success("Especialidade salva com sucesso.");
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

      <GmSection title="Pesquisa e cadastro de especialidade">
        <div className="gm-toolbar-row">
          <div className="gm-busca-wrap">
            <div className="gm-busca-group">
              <span className="gm-field-addon">Especialidade:</span>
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
          <GmBtn onClick={abrirNovo}>
            <Plus className="w-3.5 h-3.5" />
            Nova Especialidade
          </GmBtn>
        </div>
        <GmHelp>
          Utilize o campo Buscar (descrição da especialidade) ou o filtro avançado e clique em
          Continuar para pesquisar. Alterações na grade (nova, editar, status, exclusão) são
          gravadas ao confirmar em cada ação.
        </GmHelp>
      </GmSection>

      <GmSection title="Especialidades cadastradas">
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
                  <th>Urgência/Emergência</th>
                  <th>Número de Vínculos</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtradas.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="gm-empty">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  filtradas.map((e) => (
                    <tr key={e.codigo}>
                      <td>{e.codigo}</td>
                      <td>{e.descricao}</td>
                      <td>
                        <span className={e.status === "A" ? "gm-status-ativo" : "gm-status-inativo"}>
                          {e.status === "A" ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td>
                        <span className={e.urgenciaEmergencia ? "gm-status-ativo" : "gm-status-inativo"}>
                          {e.urgenciaEmergencia ? "Sim" : "Não"}
                        </span>
                      </td>
                      <td>{e.vinculos}</td>
                      <td className="gm-actions">
                        <button type="button" className="gm-link" onClick={() => abrirEditar(e)}>
                          Editar
                        </button>
                        <button
                          type="button"
                          className="gm-link"
                          onClick={() => {
                            const novo = e.status === "A" ? "I" : "A";
                            setLista((prev) =>
                              prev.map((x) => (x.codigo === e.codigo ? { ...x, status: novo } : x))
                            );
                            registrar(
                              `Status especialidade ${e.codigo}`,
                              e.status === "A" ? "Ativo" : "Inativo",
                              novo === "A" ? "Ativo" : "Inativo"
                            );
                          }}
                        >
                          {e.status === "A" ? "Inativar" : "Ativar"}
                        </button>
                        <button
                          type="button"
                          className="gm-link gm-link-danger"
                          onClick={() => {
                            if (e.vinculos > 0) {
                              toast.error("Não é possível excluir especialidade com vínculos.");
                              return;
                            }
                            setLista((prev) => prev.filter((x) => x.codigo !== e.codigo));
                            registrar(`Especialidade ${e.codigo}`, e.descricao, "");
                            toast.success("Especialidade excluída.");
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
        title="Buscar especialidade guia médico"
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
        <GmField label="Descrição (nome)" wide>
          <input value={filtroDesc} maxLength={120} onChange={(e) => setFiltroDesc(e.target.value)} />
        </GmField>
        <GmField label="Status">
          <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)}>
            <option value=""></option>
            <option value="A">Ativo</option>
            <option value="I">Inativo</option>
          </select>
        </GmField>
        <GmField label="Número de vínculos">
          <input
            value={filtroVinculos}
            maxLength={8}
            onChange={(e) => setFiltroVinculos(e.target.value.replace(/\D/g, ""))}
          />
        </GmField>
        <GmField label="Urgência/Emergência">
          <select value={filtroUrgEmer} onChange={(e) => setFiltroUrgEmer(e.target.value)}>
            <option value=""></option>
            <option value="S">Sim</option>
            <option value="N">Não</option>
          </select>
        </GmField>
        <GmHelp>Preencha pelo menos um campo para aplicar o filtro.</GmHelp>
      </GmModal>

      <GmModal
        open={cadOpen}
        onClose={() => setCadOpen(false)}
        title={editando ? "Editar Especialidade" : "Nova Especialidade"}
        footer={
          <>
            <GmBtn onClick={salvar}>Salvar</GmBtn>
            <GmBtn onClick={() => setCadOpen(false)}>Voltar</GmBtn>
          </>
        }
      >
        <GmField label="Descrição" required wide>
          <input value={formDesc} maxLength={100} onChange={(e) => setFormDesc(e.target.value)} />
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
        <GmField label="Urgência/Emergência" required>
          <div className="gm-control-box">
            <label className="gm-radio-inline">
              <input
                type="radio"
                checked={formUrgEmer === true}
                onChange={() => setFormUrgEmer(true)}
              />{" "}
              Sim
            </label>
            <label className="gm-radio-inline">
              <input
                type="radio"
                checked={formUrgEmer === false}
                onChange={() => setFormUrgEmer(false)}
              />{" "}
              Não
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
