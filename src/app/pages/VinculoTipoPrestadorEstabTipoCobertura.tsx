import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, History, Plus } from "lucide-react";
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
  },
];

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

  const abrirCadastro = () => {
    setFormRede(filtroRede || "");
    setFormTipoPrestador(filtroTipoPrestador || "");
    setFormTipoCobertura("");
    setCadOpen(true);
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
    };
    setLista((prev) => [...prev, novo]);
    registrar(
      `Vínculo ${id}`,
      "",
      `${labelRede(novo.rede)} / ${tp.nome} / ${tc.nome}`,
    );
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
          Vinculo Tipo Prestador Estab x Tipo Cobertura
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
        title="Busca e Cadastro de Vinculo"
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

      <GmSection title="Vinculos Cadastrados">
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
                    <th>Dat. Atualizacao</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="gm-empty">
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
        title="Cadastrar Vinculo"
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
            onChange={(e) =>
              setFormTipoCobertura(e.target.value)
            }
          >
            <option value="" />
            {TIPOS_COBERTURA.map((t) => (
              <option key={t.codigo} value={t.codigo}>
                {t.codigo} - {t.nome}
              </option>
            ))}
          </select>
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