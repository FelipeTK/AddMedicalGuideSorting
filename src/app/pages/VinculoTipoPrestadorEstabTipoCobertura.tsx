import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, History, List, Plus, Search } from "lucide-react";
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
import { GRUPOS_SERVICO } from "./VinculoTipoEstabGrupoServico";

const HIST_KEY = "historico-vinculo-tipo-prest-estab-cobertura";

const OPCOES_REDE = [
  { value: "", label: "" },
  { value: "D", label: "Direta" },
  { value: "I", label: "Indireta" },
];

const TIPOS_PRESTADOR = [
  { codigo: "1", nome: "Consultório Médico" },
  { codigo: "2", nome: "Hospital" },
  { codigo: "3", nome: "Laboratório" },
  { codigo: "4", nome: "Pronto-Socorro" },
  { codigo: "5", nome: "Maternidade" },
  { codigo: "6", nome: "Terapia" },
];

const TIPOS_COBERTURA = [
  { codigo: "1", nome: "Ambulatorial" },
  { codigo: "2", nome: "Hospital com Obstetrícia" },
  { codigo: "3", nome: "Hospital sem Obstetrícia" },
  { codigo: "4", nome: "Ambulatorial + Hospitalar" },
];

type Vinculo = {
  id: string;
  rede: "D" | "I";
  codTipoPrestador: string;
  nomeTipoPrestador: string;
  codTipoCobertura: string;
  nomeTipoCobertura: string;
  dtAtualizacao: string;
  status: "A" | "I";
  excecoesGrupoServico: number[];
};

const DADOS_INICIAIS: Vinculo[] = [
  {
    id: "1",
    rede: "I",
    codTipoPrestador: "2",
    nomeTipoPrestador: "Hospital",
    codTipoCobertura: "2",
    nomeTipoCobertura: "Hospital com Obstetrícia",
    dtAtualizacao: "28/08/2026 16:13",
    status: "A",
    excecoesGrupoServico: [589, 783],
  },
  {
    id: "2",
    rede: "D",
    codTipoPrestador: "1",
    nomeTipoPrestador: "Consultório Médico",
    codTipoCobertura: "1",
    nomeTipoCobertura: "Ambulatorial",
    dtAtualizacao: "15/07/2026 10:20",
    status: "A",
    excecoesGrupoServico: [],
  },
  {
    id: "3",
    rede: "I",
    codTipoPrestador: "3",
    nomeTipoPrestador: "Laboratório",
    codTipoCobertura: "4",
    nomeTipoCobertura: "Odontológico",
    dtAtualizacao: "01/08/2026 09:45",
    status: "I",
    excecoesGrupoServico: [],
  },
];

/** Rede Direta: grupo de serviço TOP (TS.UN_GRUPO_SERVICO) | Rede Indireta: grupo de serviço PTU (TS_000008.PTU_UN_GRUPO_SERVICO) */
function origemGrupoServico(rede: string) {
  return rede === "I" ? "PTU" : "TOP";
}

function nomeGrupoServico(id: number) {
  return GRUPOS_SERVICO.find((g) => g.id === id)?.descricao ?? String(id);
}

function ordenarGruposPorNome(ids: number[]) {
  return [...ids].sort((a, b) =>
    nomeGrupoServico(a).localeCompare(nomeGrupoServico(b), "pt-BR"),
  );
}

function descreverGrupos(ids: number[]) {
  return ids.map((g) => `${g} - ${nomeGrupoServico(g)}`).join("; ");
}

function labelRede(v: string) {
  return OPCOES_REDE.find((o) => o.value === v)?.label ?? v;
}

function labelStatus(v: "A" | "I") {
  return v === "A" ? "Ativo" : "Inativo";
}

function formatarTipoCobertura(cod: string, nome: string) {
  return `${cod} - ${nome}`;
}

export function VinculoTipoPrestadorEstabTipoCobertura() {
  const [lista, setLista] = useState<Vinculo[]>(DADOS_INICIAIS);
  const [seq, setSeq] = useState(4);
  const [filtroRede, setFiltroRede] = useState("");
  const [filtroTipoPrestador, setFiltroTipoPrestador] =
    useState("");
  const [pesquisou, setPesquisou] = useState(false);

  const [cadOpen, setCadOpen] = useState(false);
  const [formRede, setFormRede] = useState("");
  const [formTipoPrestador, setFormTipoPrestador] =
    useState("");
  const [formTipoCobertura, setFormTipoCobertura] =
    useState("");
  const [formExcecoes, setFormExcecoes] = useState<number[]>([]);

  const [excecaoVinculoId, setExcecaoVinculoId] = useState<
    string | null
  >(null);

  const [gruposOpen, setGruposOpen] = useState(false);
  const [alvoGrupos, setAlvoGrupos] = useState<"form" | "vinculo">(
    "form",
  );
  const [buscaGrupo, setBuscaGrupo] = useState("");
  const [gruposSelecionados, setGruposSelecionados] = useState<
    number[]
  >([]);

  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>(
    [],
  );

  const registrar = (
    campo: string,
    ant: string,
    novo: string,
  ) => {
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
    setFiltroRede("");
    setFiltroTipoPrestador("");
    setPesquisou(false);
  };

  const continuar = () => {
    if (!filtroRede) {
      toast.error("Informe a Rede para pesquisar.");
      return;
    }
    setPesquisou(true);
  };

  const legendaFiltro = useMemo(() => {
    const partes: string[] = [];
    if (filtroRede) {
      partes.push(`Rede: ${labelRede(filtroRede)}`);
    }
    if (filtroTipoPrestador) {
      const tp = TIPOS_PRESTADOR.find(
        (t) => t.codigo === filtroTipoPrestador,
      );
      partes.push(
        `Tipo Prestador: ${tp ? `${tp.codigo} - ${tp.nome}` : filtroTipoPrestador}`,
      );
    }
    return partes.join(" | ");
  }, [filtroRede, filtroTipoPrestador]);

  const filtrados = useMemo(() => {
    if (!pesquisou || !filtroRede) return [];
    return lista.filter((item) => {
      if (item.rede !== filtroRede) return false;
      if (
        filtroTipoPrestador &&
        item.codTipoPrestador !== filtroTipoPrestador
      )
        return false;
      return true;
    });
  }, [lista, pesquisou, filtroRede, filtroTipoPrestador]);

  const vinculoExcecao =
    lista.find((v) => v.id === excecaoVinculoId) ?? null;

  const excecoesAlvo =
    alvoGrupos === "vinculo"
      ? (vinculoExcecao?.excecoesGrupoServico ?? [])
      : formExcecoes;
  const redeAlvo =
    alvoGrupos === "vinculo" ? (vinculoExcecao?.rede ?? "") : formRede;

  const gruposDisponiveis = useMemo(() => {
    const termo = buscaGrupo.trim().toLowerCase();
    return GRUPOS_SERVICO.filter(
      (g) =>
        !excecoesAlvo.includes(g.id) &&
        (!termo ||
          String(g.id).includes(termo) ||
          g.descricao.toLowerCase().includes(termo)),
    ).sort((a, b) => a.descricao.localeCompare(b.descricao, "pt-BR"));
  }, [buscaGrupo, excecoesAlvo]);

  const excecoesOrdenadas = useMemo(
    () => ordenarGruposPorNome(formExcecoes),
    [formExcecoes],
  );

  const todosDisponiveisMarcados =
    gruposDisponiveis.length > 0 &&
    gruposDisponiveis.every((g) => gruposSelecionados.includes(g.id));

  const abrirCadastro = () => {
    setFormRede(filtroRede || "");
    setFormTipoPrestador(filtroTipoPrestador || "");
    setFormTipoCobertura("");
    setFormExcecoes([]);
    setCadOpen(true);
  };

  const abrirGrupos = (alvo: "form" | "vinculo") => {
    setAlvoGrupos(alvo);
    setBuscaGrupo("");
    setGruposSelecionados([]);
    setGruposOpen(true);
  };

  const atualizarExcecoesVinculo = (
    item: Vinculo,
    novas: number[],
    acao: string,
    grupos: number[],
  ) => {
    setLista((prev) =>
      prev.map((v) =>
        v.id === item.id
          ? {
              ...v,
              excecoesGrupoServico: ordenarGruposPorNome(novas),
              dtAtualizacao: formatarDataHora(),
            }
          : v,
      ),
    );
    registrar(
      `Vínculo ${item.id} exceções por grupo de serviço (${acao})`,
      acao === "removido" ? descreverGrupos(grupos) : "",
      acao === "removido" ? "" : descreverGrupos(grupos),
    );
  };

  const removerExcecaoVinculo = (item: Vinculo, grupo: number) => {
    atualizarExcecoesVinculo(
      item,
      item.excecoesGrupoServico.filter((g) => g !== grupo),
      "removido",
      [grupo],
    );
    toast.success("Grupo de serviço removido da exceção.");
  };

  const fecharGrupos = () => {
    setGruposOpen(false);
    setBuscaGrupo("");
    setGruposSelecionados([]);
  };

  const alternarGrupo = (id: number) => {
    setGruposSelecionados((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id],
    );
  };

  const alternarTodosGrupos = () => {
    const ids = gruposDisponiveis.map((g) => g.id);
    setGruposSelecionados((prev) =>
      todosDisponiveisMarcados
        ? prev.filter((id) => !ids.includes(id))
        : Array.from(new Set([...prev, ...ids])),
    );
  };

  const adicionarExcecoes = () => {
    if (gruposSelecionados.length === 0) {
      toast.error("Selecione ao menos um grupo de serviço.");
      return;
    }
    if (alvoGrupos === "vinculo") {
      if (!vinculoExcecao) return;
      atualizarExcecoesVinculo(
        vinculoExcecao,
        Array.from(
          new Set([
            ...vinculoExcecao.excecoesGrupoServico,
            ...gruposSelecionados,
          ]),
        ),
        "adicionado",
        gruposSelecionados,
      );
    } else {
      setFormExcecoes((prev) =>
        Array.from(new Set([...prev, ...gruposSelecionados])),
      );
    }
    toast.success(
      `${gruposSelecionados.length} grupo(s) de serviço adicionado(s) à exceção.`,
    );
    fecharGrupos();
  };

  const removerExcecao = (id: number) => {
    setFormExcecoes((prev) => prev.filter((g) => g !== id));
  };

  const incluir = () => {
    if (!formRede) {
      toast.error("Rede é obrigatória.");
      return;
    }
    if (!formTipoPrestador) {
      toast.error("Tipo Prestador é obrigatório.");
      return;
    }
    if (!formTipoCobertura) {
      toast.error("Tipo Cobertura é obrigatório.");
      return;
    }

    const tp = TIPOS_PRESTADOR.find(
      (t) => t.codigo === formTipoPrestador,
    );
    const tc = TIPOS_COBERTURA.find(
      (t) => t.codigo === formTipoCobertura,
    );
    if (!tp || !tc) return;

    const duplicado = lista.some(
      (v) =>
        v.rede === formRede &&
        v.codTipoPrestador === formTipoPrestador &&
        v.codTipoCobertura === formTipoCobertura,
    );
    if (duplicado) {
      toast.error(
        "Vínculo já cadastrado para esta combinação.",
      );
      return;
    }

    const id = String(seq);
    setSeq((n) => n + 1);
    const novo: Vinculo = {
      id,
      rede: formRede as "D" | "I",
      codTipoPrestador: tp.codigo,
      nomeTipoPrestador: tp.nome,
      codTipoCobertura: tc.codigo,
      nomeTipoCobertura: tc.nome,
      dtAtualizacao: formatarDataHora(),
      status: "A",
      excecoesGrupoServico: excecoesOrdenadas,
    };
    setLista((prev) => [...prev, novo]);
    registrar(
      `Vínculo ${id}`,
      "",
      `${labelRede(novo.rede)} / ${tp.nome} / ${tc.nome}`,
    );
    if (novo.excecoesGrupoServico.length > 0) {
      registrar(
        `Vínculo ${id} exceções por grupo de serviço`,
        "",
        descreverGrupos(novo.excecoesGrupoServico),
      );
    }
    setFiltroRede(formRede);
    setFiltroTipoPrestador(formTipoPrestador);
    setPesquisou(true);
    setCadOpen(false);
    toast.success("Vínculo incluído com sucesso.");
  };

  const alterarStatus = (item: Vinculo, status: "A" | "I") => {
    if (item.status === status) return;
    setLista((prev) =>
      prev.map((v) =>
        v.id === item.id
          ? { ...v, status, dtAtualizacao: formatarDataHora() }
          : v,
      ),
    );
    registrar(
      `Vínculo ${item.id} status`,
      labelStatus(item.status),
      labelStatus(status),
    );
    toast.success("Status alterado.");
  };

  return (
    <GmPage>
      <div
        style={{ marginBottom: 8, fontSize: 12, color: "#777" }}
      >
        TOP Saúde V12 &gt; Gestão Prestador &gt; Rede Indireta
        &gt;{" "}
        <strong style={{ color: "#333" }}>
          Vínculo Tipo Prestador Estab x Tipo Cobertura
        </strong>
      </div>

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

      <GmSection
        title="Busca e Cadastro de Vínculo"
        headerRight={
          <GmBtn onClick={abrirCadastro}>
            <Plus className="w-3.5 h-3.5" />
            Adicionar
          </GmBtn>
        }
      >
        <GmField label="Rede">
          <select
            value={filtroRede}
            onChange={(e) => {
              setFiltroRede(e.target.value);
              setFiltroTipoPrestador("");
            }}
          >
            {OPCOES_REDE.map((o) => (
              <option
                key={o.value || "rede-vazio"}
                value={o.value}
              >
                {o.label}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Tipo Prestador">
          <select
            value={filtroTipoPrestador}
            disabled={!filtroRede}
            onChange={(e) =>
              setFiltroTipoPrestador(e.target.value)
            }
          >
            <option value="" />
            {TIPOS_PRESTADOR.map((t) => (
              <option key={t.codigo} value={t.codigo}>
                {t.codigo} - {t.nome}
              </option>
            ))}
          </select>
        </GmField>
      </GmSection>

      <GmSection title="Vínculos Cadastrados">
        {!pesquisou ? (
          <p className="gm-empty">
            Informe a Rede e clique em Continuar.
          </p>
        ) : (
          <>
            <p
              style={{
                margin: "0 0 10px",
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {legendaFiltro}
            </p>
            <div className="gm-table-wrap">
              <table className="gm-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th>Cod. Tipo Prestador</th>
                    <th>Tipo Prestador</th>
                    <th>Tipo Cobertura</th>
                    <th style={{ textAlign: "center" }}>
                      Ex.Grupo Serviço
                    </th>
                    <th>Dat. Atualizacao</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="gm-empty">
                        Nenhum vínculo encontrado.
                      </td>
                    </tr>
                  ) : (
                    filtrados.map((item, idx) => (
                      <tr key={item.id}>
                        <td>{idx + 1}</td>
                        <td>{item.codTipoPrestador}</td>
                        <td>{item.nomeTipoPrestador}</td>
                        <td>
                          {formatarTipoCobertura(
                            item.codTipoCobertura,
                            item.nomeTipoCobertura,
                          )}
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <button
                            type="button"
                            className="gm-link"
                            onClick={() => setExcecaoVinculoId(item.id)}
                            title="Exceções por grupo de serviço"
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <List className="w-4 h-4" />
                            {item.excecoesGrupoServico.length > 0
                              ? `(${item.excecoesGrupoServico.length})`
                              : ""}
                          </button>
                        </td>
                        <td>{item.dtAtualizacao}</td>
                        <td>
                          <select
                            value={item.status}
                            onChange={(e) =>
                              alterarStatus(
                                item,
                                e.target.value as "A" | "I",
                              )
                            }
                            style={{ minWidth: 90 }}
                          >
                            <option value="A">Ativo</option>
                            <option value="I">Inativo</option>
                          </select>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </GmSection>

      <GmModal
        open={cadOpen}
        onClose={() => setCadOpen(false)}
        title="Cadastrar Vínculo"
        large
        footer={
          <>
            <GmBtn onClick={incluir}>Incluir</GmBtn>
            <GmBtn onClick={() => setCadOpen(false)}>
              Voltar
            </GmBtn>
          </>
        }
      >
        <GmField label="Rede">
          <select
            value={formRede}
            onChange={(e) => {
              setFormRede(e.target.value);
              setFormTipoPrestador("");
              setFormExcecoes([]);
            }}
          >
            {OPCOES_REDE.map((o) => (
              <option
                key={o.value || "form-rede-vazio"}
                value={o.value}
              >
                {o.label}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Tipo Prestador">
          <select
            value={formTipoPrestador}
            disabled={!formRede}
            onChange={(e) =>
              setFormTipoPrestador(e.target.value)
            }
          >
            <option value="" />
            {TIPOS_PRESTADOR.map((t) => (
              <option key={t.codigo} value={t.codigo}>
                {t.codigo} - {t.nome}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Tipo Cobertura">
          <select
            value={formTipoCobertura}
            onChange={(e) => {
              setFormTipoCobertura(e.target.value);
              if (!e.target.value) setFormExcecoes([]);
            }}
          >
            <option value="" />
            {TIPOS_COBERTURA.map((t) => (
              <option key={t.codigo} value={t.codigo}>
                {t.codigo} - {t.nome}
              </option>
            ))}
          </select>
        </GmField>

        {formTipoCobertura && (
          <div style={{ marginTop: 14 }}>
            <GmSection
              title="Adicionar exceções por grupo de serviço"
              headerRight={
                <GmBtn
                  onClick={() => {
                    if (!formRede) {
                      toast.error("Informe a Rede antes de adicionar exceções.");
                      return;
                    }
                    abrirGrupos("form");
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  Adicionar
                </GmBtn>
              }
            >
              <div className="gm-table-wrap" style={{ maxHeight: 260 }}>
                <table className="gm-table">
                  <thead>
                    <tr>
                      <th style={{ width: 70 }}>Cód.</th>
                      <th>Grupo de Serviço</th>
                      <th style={{ width: 90, textAlign: "center" }}>
                        Ação
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {excecoesOrdenadas.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="gm-empty">
                          Nenhum grupo de serviço adicionado à exceção.
                        </td>
                      </tr>
                    ) : (
                      excecoesOrdenadas.map((g) => (
                        <tr key={g}>
                          <td>{g}</td>
                          <td>{nomeGrupoServico(g)}</td>
                          <td style={{ textAlign: "center" }}>
                            <button
                              type="button"
                              className="gm-link gm-link-danger"
                              onClick={() => removerExcecao(g)}
                            >
                              Remover
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <small className="gm-help">
                {excecoesOrdenadas.length} grupo(s) de serviço{" "}
                {origemGrupoServico(formRede)} na exceção.
              </small>
            </GmSection>
          </div>
        )}
      </GmModal>

      <GmModal
        open={vinculoExcecao !== null}
        onClose={() => setExcecaoVinculoId(null)}
        title="Exceções por Grupo de Serviço"
        large
        footer={
          <GmBtn onClick={() => setExcecaoVinculoId(null)}>Voltar</GmBtn>
        }
      >
        {vinculoExcecao && (
          <>
            <p style={{ margin: "0 0 10px", fontSize: 12, fontWeight: 600 }}>
              Rede: {labelRede(vinculoExcecao.rede)} (
              {origemGrupoServico(vinculoExcecao.rede)}) | Tipo Prestador:{" "}
              {vinculoExcecao.codTipoPrestador} -{" "}
              {vinculoExcecao.nomeTipoPrestador} | Tipo Cobertura:{" "}
              {formatarTipoCobertura(
                vinculoExcecao.codTipoCobertura,
                vinculoExcecao.nomeTipoCobertura,
              )}
            </p>
            <GmSection
              title={`Grupos de Serviço na Exceção (${vinculoExcecao.excecoesGrupoServico.length})`}
              headerRight={
                <GmBtn onClick={() => abrirGrupos("vinculo")}>
                  <Plus className="w-3.5 h-3.5" />
                  Adicionar
                </GmBtn>
              }
            >
              <div className="gm-table-wrap" style={{ maxHeight: 360 }}>
                <table className="gm-table">
                  <thead>
                    <tr>
                      <th style={{ width: 70 }}>Cód.</th>
                      <th>Grupo de Serviço</th>
                      <th style={{ width: 90, textAlign: "center" }}>
                        Ação
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {vinculoExcecao.excecoesGrupoServico.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="gm-empty">
                          Nenhum grupo de serviço na exceção deste vínculo.
                        </td>
                      </tr>
                    ) : (
                      ordenarGruposPorNome(
                        vinculoExcecao.excecoesGrupoServico,
                      ).map((g) => (
                        <tr key={g}>
                          <td>{g}</td>
                          <td>{nomeGrupoServico(g)}</td>
                          <td style={{ textAlign: "center" }}>
                            <button
                              type="button"
                              className="gm-link gm-link-danger"
                              onClick={() =>
                                removerExcecaoVinculo(vinculoExcecao, g)
                              }
                            >
                              Remover
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </GmSection>
          </>
        )}
      </GmModal>

      <GmModal
        open={gruposOpen}
        onClose={fecharGrupos}
        title={`Adicionar Exceção por Grupo de Serviço - Rede ${labelRede(redeAlvo)} (${origemGrupoServico(redeAlvo)})`}
        large
        footer={
          <>
            <GmBtn onClick={adicionarExcecoes}>
              Adicionar
              {gruposSelecionados.length > 0
                ? ` (${gruposSelecionados.length})`
                : ""}
            </GmBtn>
            <GmBtn onClick={fecharGrupos}>Voltar</GmBtn>
          </>
        }
      >
        <div style={{ marginBottom: 10, display: "flex", gap: 6 }}>
          <input
            type="text"
            placeholder="Filtrar por código ou descrição..."
            value={buscaGrupo}
            onChange={(e) => setBuscaGrupo(e.target.value)}
            style={{
              flex: 1,
              height: 28,
              padding: "3px 8px",
              fontSize: 12,
              border: "1px solid #ccc",
              borderRadius: 3,
              boxSizing: "border-box",
            }}
            autoFocus
          />
          <GmBtn onClick={() => setBuscaGrupo("")}>
            <Search className="w-3.5 h-3.5" />
            Limpar
          </GmBtn>
        </div>
        <div className="gm-table-wrap" style={{ maxHeight: 420 }}>
          <table className="gm-table">
            <thead>
              <tr>
                <th style={{ width: 40, textAlign: "center" }}>
                  <input
                    type="checkbox"
                    checked={todosDisponiveisMarcados}
                    onChange={alternarTodosGrupos}
                    disabled={gruposDisponiveis.length === 0}
                    title="Selecionar todos os grupos listados"
                  />
                </th>
                <th style={{ width: 70 }}>Cód.</th>
                <th>Grupo de Serviço</th>
              </tr>
            </thead>
            <tbody>
              {gruposDisponiveis.length === 0 ? (
                <tr>
                  <td colSpan={3} className="gm-empty">
                    Nenhum grupo de serviço disponível.
                  </td>
                </tr>
              ) : (
                gruposDisponiveis.map((g) => (
                  <tr
                    key={g.id}
                    onClick={() => alternarGrupo(g.id)}
                    style={{ cursor: "pointer" }}
                  >
                    <td style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={gruposSelecionados.includes(g.id)}
                        onChange={() => alternarGrupo(g.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </td>
                    <td>{g.id}</td>
                    <td>{g.descricao}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <small className="gm-help">
          {gruposSelecionados.length} selecionado(s) de{" "}
          {gruposDisponiveis.length} grupo(s) listado(s). Grupos já
          adicionados à exceção não aparecem na lista.
        </small>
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