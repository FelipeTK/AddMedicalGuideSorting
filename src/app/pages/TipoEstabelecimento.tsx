import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, History, Plus, Save, Trash2 } from "lucide-react";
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

const HIST_KEY = "historico-tipo-estabelecimento";

type RedeDireta = {
  especialidade: boolean;
  grupoServico: boolean;
  tipoEstabelecimento: boolean;
};

type RedeIndireta = {
  especialidade: boolean;
  grupoServico: boolean;
  perfilAssistencial: boolean;
};

type TipoEstabelecimentoItem = {
  id: string;
  codigo: number;
  descricao: string;
  redeDireta: RedeDireta;
  redeIndireta: RedeIndireta;
};

type BaselineVinculos = {
  redeDireta: RedeDireta;
  redeIndireta: RedeIndireta;
};

const TIPOS_INICIAIS: TipoEstabelecimentoItem[] = [
  {
    id: "12",
    codigo: 12,
    descricao: "Médico/Clínica",
    redeDireta: { especialidade: true, grupoServico: false, tipoEstabelecimento: true },
    redeIndireta: { especialidade: true, grupoServico: false, perfilAssistencial: false },
  },
  {
    id: "4",
    codigo: 4,
    descricao: "Hospital",
    redeDireta: { especialidade: true, grupoServico: true, tipoEstabelecimento: true },
    redeIndireta: { especialidade: true, grupoServico: true, perfilAssistencial: true },
  },
  {
    id: "3",
    codigo: 3,
    descricao: "Laboratórios e exames",
    redeDireta: { especialidade: false, grupoServico: true, tipoEstabelecimento: false },
    redeIndireta: { especialidade: false, grupoServico: true, perfilAssistencial: false },
  },
  {
    id: "7",
    codigo: 7,
    descricao: "Pronto-Socorro",
    redeDireta: { especialidade: true, grupoServico: true, tipoEstabelecimento: false },
    redeIndireta: { especialidade: true, grupoServico: false, perfilAssistencial: true },
  },
  {
    id: "8",
    codigo: 8,
    descricao: "Maternidade",
    redeDireta: { especialidade: true, grupoServico: false, tipoEstabelecimento: true },
    redeIndireta: { especialidade: true, grupoServico: false, perfilAssistencial: false },
  },
  {
    id: "9",
    codigo: 9,
    descricao: "Terapia",
    redeDireta: { especialidade: true, grupoServico: true, tipoEstabelecimento: false },
    redeIndireta: { especialidade: true, grupoServico: true, perfilAssistencial: false },
  },
];

const VINCULOS_DIRETA: { key: keyof RedeDireta; label: string }[] = [
  { key: "especialidade", label: "Especialidade" },
  { key: "grupoServico", label: "Grupo de Serviço" },
  { key: "tipoEstabelecimento", label: "Tipo Estabelecimento" },
];

const VINCULOS_INDIRETA: { key: keyof RedeIndireta; label: string }[] = [
  { key: "especialidade", label: "Especialidade" },
  { key: "grupoServico", label: "Grupo de Serviço" },
  { key: "perfilAssistencial", label: "Perfil Assistencial" },
];

function clonarBaseline(item: TipoEstabelecimentoItem): BaselineVinculos {
  return {
    redeDireta: { ...item.redeDireta },
    redeIndireta: { ...item.redeIndireta },
  };
}

export function TipoEstabelecimento() {
  const [tipos, setTipos] = useState<TipoEstabelecimentoItem[]>(TIPOS_INICIAIS);
  const [selecionadoId, setSelecionadoId] = useState("");
  const [baseline, setBaseline] = useState<BaselineVinculos | null>(null);
  const [seq, setSeq] = useState(100);
  const [modalNovo, setModalNovo] = useState(false);
  const [novaDescricao, setNovaDescricao] = useState("");
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const selecionado = useMemo(
    () => tipos.find((t) => t.id === selecionadoId) ?? null,
    [tipos, selecionadoId]
  );

  const pendente = useMemo(() => {
    if (!selecionado || !baseline) return false;
    return (
      JSON.stringify(selecionado.redeDireta) !== JSON.stringify(baseline.redeDireta) ||
      JSON.stringify(selecionado.redeIndireta) !== JSON.stringify(baseline.redeIndireta)
    );
  }, [selecionado, baseline]);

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

  const selecionarTipo = (id: string) => {
    if (pendente && selecionado && baseline) {
      setTipos((prev) =>
        prev.map((t) =>
          t.id === selecionado.id
            ? { ...t, redeDireta: { ...baseline.redeDireta }, redeIndireta: { ...baseline.redeIndireta } }
            : t
        )
      );
    }

    setSelecionadoId(id);
    if (!id) {
      setBaseline(null);
      return;
    }
    const item = tipos.find((t) => t.id === id);
    setBaseline(item ? clonarBaseline(item) : null);
  };

  const limpar = () => {
    if (pendente && selecionado && baseline) {
      setTipos((prev) =>
        prev.map((t) =>
          t.id === selecionado.id
            ? { ...t, redeDireta: { ...baseline.redeDireta }, redeIndireta: { ...baseline.redeIndireta } }
            : t
        )
      );
    }
    setSelecionadoId("");
    setBaseline(null);
  };

  const excluir = () => {
    if (!selecionado) {
      toast.error("Selecione um Tipo de Estabelecimento.");
      return;
    }
    setTipos((prev) => prev.filter((t) => t.id !== selecionado.id));
    registrar(`Tipo ${selecionado.descricao}`, selecionado.descricao, "");
    setSelecionadoId("");
    setBaseline(null);
    toast.success("Tipo de Estabelecimento excluído.");
  };

  const salvar = () => {
    if (!selecionado || !baseline || !pendente) return;

    VINCULOS_DIRETA.forEach((v) => {
      const ant = baseline.redeDireta[v.key];
      const atual = selecionado.redeDireta[v.key];
      if (ant !== atual) {
        registrar(
          `${selecionado.descricao} / Rede Direta / ${v.label}`,
          ant ? "Sim" : "Não",
          atual ? "Sim" : "Não"
        );
      }
    });

    VINCULOS_INDIRETA.forEach((v) => {
      const ant = baseline.redeIndireta[v.key];
      const atual = selecionado.redeIndireta[v.key];
      if (ant !== atual) {
        registrar(
          `${selecionado.descricao} / Rede Indireta / ${v.label}`,
          ant ? "Sim" : "Não",
          atual ? "Sim" : "Não"
        );
      }
    });

    setBaseline(clonarBaseline(selecionado));
    toast.success("Vínculos salvos com sucesso.");
  };

  const adicionar = () => {
    const desc = novaDescricao.trim();
    if (!desc) {
      toast.error("Informe a descrição do Tipo de Estabelecimento.");
      return;
    }
    if (tipos.some((t) => t.descricao.toLowerCase() === desc.toLowerCase())) {
      toast.error("Já existe um Tipo de Estabelecimento com esta descrição.");
      return;
    }
    const codigo = seq;
    const id = String(codigo);
    setSeq((n) => n + 1);
    const novo: TipoEstabelecimentoItem = {
      id,
      codigo,
      descricao: desc,
      redeDireta: { especialidade: false, grupoServico: false, tipoEstabelecimento: false },
      redeIndireta: { especialidade: false, grupoServico: false, perfilAssistencial: false },
    };
    setTipos((prev) => [...prev, novo]);
    setSelecionadoId(id);
    setBaseline(clonarBaseline(novo));
    setModalNovo(false);
    setNovaDescricao("");
    registrar(`Tipo ${desc}`, "", "Criado");
    toast.success("Tipo de Estabelecimento adicionado.");
  };

  const toggleDireta = (key: keyof RedeDireta) => {
    if (!selecionado) return;
    setTipos((prev) =>
      prev.map((t) =>
        t.id === selecionado.id
          ? { ...t, redeDireta: { ...t.redeDireta, [key]: !t.redeDireta[key] } }
          : t
      )
    );
  };

  const toggleIndireta = (key: keyof RedeIndireta) => {
    if (!selecionado) return;
    setTipos((prev) =>
      prev.map((t) =>
        t.id === selecionado.id
          ? { ...t, redeIndireta: { ...t.redeIndireta, [key]: !t.redeIndireta[key] } }
          : t
      )
    );
  };

  return (
    <GmPage>
      <GmToolbar
        left={
          <>
            <GmBtn onClick={limpar} title="Limpar">
              <Eraser className="w-3.5 h-3.5" />
              Limpar
            </GmBtn>
            <GmBtn onClick={excluir} title="Excluir">
              <Trash2 className="w-3.5 h-3.5" />
              Excluir
            </GmBtn>
            {pendente ? (
              <GmBtn onClick={salvar} title="Salvar" className="gm-btn-primary">
                <Save className="w-3.5 h-3.5" />
                Salvar
              </GmBtn>
            ) : null}
          </>
        }
        right={
          <GmBtn
            onClick={() => {
              setHistorico(lerHistorico(HIST_KEY).slice(0, 30));
              setHistOpen(true);
            }}
            title="Histórico"
          >
            <History className="w-3.5 h-3.5" />
            Histórico
          </GmBtn>
        }
      />

      <GmSection
        title="Busca e Cadastro"
        headerRight={
          <GmBtn
            onClick={() => {
              setNovaDescricao("");
              setModalNovo(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar
          </GmBtn>
        }
      >
        <div className="gm-toolbar-row" style={{ alignItems: "center" }}>
          <GmField label="Tipo de Estabelecimento" wide>
            <select
              value={selecionadoId}
              onChange={(e) => selecionarTipo(e.target.value)}
              style={{ minWidth: 320, width: 320 }}
            >
              <option value="">Selecione...</option>
              {tipos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.descricao}
                </option>
              ))}
            </select>
          </GmField>
        </div>
        <GmHelp>
          Selecione um dos tipos cadastrados para configurar os vínculos de Rede Direta e Rede
          Indireta. Ao alterar as seleções, clique em Salvar na toolbar.
        </GmHelp>
      </GmSection>

      <GmSection title="Tipo Vínculo - Rede Direta">
        {!selecionado ? (
          <p className="gm-empty">Selecione um Tipo de Estabelecimento.</p>
        ) : (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Seleção</th>
                  <th>Tipo de Vínculo</th>
                </tr>
              </thead>
              <tbody>
                {VINCULOS_DIRETA.map((v) => (
                  <tr key={v.key}>
                    <td style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={selecionado.redeDireta[v.key]}
                        onChange={() => toggleDireta(v.key)}
                      />
                    </td>
                    <td>{v.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GmSection>

      <GmSection title="Tipo Vínculo - Rede Indireta">
        {!selecionado ? (
          <p className="gm-empty">Selecione um Tipo de Estabelecimento.</p>
        ) : (
          <div className="gm-table-wrap">
            <table className="gm-table">
              <thead>
                <tr>
                  <th style={{ width: 80 }}>Seleção</th>
                  <th>Tipo de Vínculo</th>
                </tr>
              </thead>
              <tbody>
                {VINCULOS_INDIRETA.map((v) => (
                  <tr key={v.key}>
                    <td style={{ textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={selecionado.redeIndireta[v.key]}
                        onChange={() => toggleIndireta(v.key)}
                      />
                    </td>
                    <td>{v.label}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GmSection>

      <GmModal
        open={modalNovo}
        onClose={() => setModalNovo(false)}
        title="Novo Tipo de Estabelecimento"
        footer={
          <>
            <GmBtn onClick={adicionar}>Salvar</GmBtn>
            <GmBtn onClick={() => setModalNovo(false)}>Voltar</GmBtn>
          </>
        }
      >
        <GmField label="Descrição" required wide>
          <input
            value={novaDescricao}
            maxLength={100}
            onChange={(e) => setNovaDescricao(e.target.value)}
            placeholder="Ex.: Ambulatório"
          />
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
