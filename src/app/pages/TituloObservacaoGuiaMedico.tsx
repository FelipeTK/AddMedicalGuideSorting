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

const HIST_KEY = "historico-titulo-obs-guia-medico";

type Titulo = { codigo: number; titulo: string; vinculos: number };

const MOCK: Titulo[] = [
  { codigo: 1, titulo: "Plantão 24h", vinculos: 2 },
  { codigo: 2, titulo: "Atendimento pediátrico", vinculos: 0 },
  { codigo: 3, titulo: "Exames laboratoriais", vinculos: 1 },
];

export function TituloObservacaoGuiaMedico() {
  const [lista, setLista] = useState<Titulo[]>(MOCK);
  const [seq, setSeq] = useState(4);
  const [busca, setBusca] = useState("");
  const [filtroTitulo, setFiltroTitulo] = useState("");
  const [pesquisou, setPesquisou] = useState(false);
  const [filtroAvOpen, setFiltroAvOpen] = useState(false);
  const [cadOpen, setCadOpen] = useState(false);
  const [editando, setEditando] = useState<Titulo | null>(null);
  const [formTitulo, setFormTitulo] = useState("");
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const filtrados = useMemo(() => {
    if (!pesquisou) return [];
    const termo = (filtroTitulo || busca).trim().toLowerCase();
    if (!termo) return lista;
    return lista.filter((t) => t.titulo.toLowerCase().includes(termo));
  }, [lista, pesquisou, busca, filtroTitulo]);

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
    setFiltroTitulo("");
    setPesquisou(false);
  };

  const continuar = () => {
    if (!busca.trim() && !filtroTitulo.trim()) {
      toast.error("Preencha o campo para pesquisar.");
      return;
    }
    setPesquisou(true);
  };

  const salvar = () => {
    if (!formTitulo.trim()) {
      toast.error("Informe o título.");
      return;
    }
    if (editando) {
      registrar(`Título ${editando.codigo}`, editando.titulo, formTitulo.trim());
      setLista((prev) =>
        prev.map((t) => (t.codigo === editando.codigo ? { ...t, titulo: formTitulo.trim() } : t))
      );
    } else {
      const codigo = seq;
      setSeq((n) => n + 1);
      setLista((prev) => [...prev, { codigo, titulo: formTitulo.trim(), vinculos: 0 }]);
      registrar(`Título ${codigo}`, "", formTitulo.trim());
    }
    setCadOpen(false);
    setPesquisou(true);
    toast.success("Título salvo com sucesso.");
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

      <GmSection title="Pesquisa e cadastro de título">
        <div className="gm-toolbar-row">
          <div className="gm-busca-wrap">
            <div className="gm-busca-group">
              <span className="gm-field-addon">Título:</span>
              <input
                value={busca}
                placeholder="Selecione..."
                maxLength={120}
                onChange={(e) => setBusca(e.target.value)}
              />
              <GmBtn title="Busca avançada" onClick={() => setFiltroAvOpen(true)}>
                <Search className="w-3.5 h-3.5" />
              </GmBtn>
            </div>
          </div>
          <GmBtn
            onClick={() => {
              setEditando(null);
              setFormTitulo("");
              setCadOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            Novo título
          </GmBtn>
        </div>
        <GmHelp>
          Utilize o campo Buscar (título da observação) ou a busca avançada e clique em Continuar
          para pesquisar.
        </GmHelp>
      </GmSection>

      <GmSection title="Títulos cadastrados">
        {!pesquisou ? (
          <p className="gm-empty">Informe um filtro e clique em Continuar.</p>
        ) : (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Título</th>
                  <th>Número de Vínculos</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="gm-empty">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                ) : (
                  filtrados.map((t) => (
                    <tr key={t.codigo}>
                      <td>{t.codigo}</td>
                      <td>{t.titulo}</td>
                      <td>{t.vinculos}</td>
                      <td className="gm-actions">
                        <button
                          type="button"
                          className="gm-link"
                          onClick={() => {
                            setEditando(t);
                            setFormTitulo(t.titulo);
                            setCadOpen(true);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="gm-link gm-link-danger"
                          onClick={() => {
                            if (t.vinculos > 0) {
                              toast.error("Não é possível excluir título com vínculos.");
                              return;
                            }
                            setLista((prev) => prev.filter((x) => x.codigo !== t.codigo));
                            registrar(`Título ${t.codigo}`, t.titulo, "");
                            toast.success("Título excluído.");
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
                setBusca(filtroTitulo);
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
        <div className="gm-field-full">
          <label className="gm-field-addon" htmlFor="txtFiltroTitulo">
            Título:
          </label>
          <textarea
            id="txtFiltroTitulo"
            className="gm-textarea"
            rows={4}
            maxLength={40}
            value={filtroTitulo}
            onChange={(e) => setFiltroTitulo(e.target.value)}
          />
        </div>
        <GmHelp>Preencha o campo para aplicar o filtro.</GmHelp>
      </GmModal>

      <GmModal
        open={cadOpen}
        onClose={() => setCadOpen(false)}
        title={editando ? "Editar título" : "Novo título"}
        footer={
          <>
            <GmBtn onClick={salvar}>Salvar</GmBtn>
            <GmBtn onClick={() => setCadOpen(false)}>Voltar</GmBtn>
          </>
        }
      >
        <GmField label="Título" required wide>
          <input value={formTitulo} maxLength={40} onChange={(e) => setFormTitulo(e.target.value)} />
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
