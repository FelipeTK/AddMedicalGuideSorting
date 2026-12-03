import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, History, Save } from "lucide-react";
import {
  GmBtn,
  GmField,
  GmHelp,
  GmHistoricoModal,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
  gravarHistorico,
  lerHistorico,
  type HistoricoItem,
} from "../components/gm/GmPrimitives";

const HIST_KEY = "historico-ordenacao-guia-medico";

type Valores = {
  rankingPdq: string;
  preferencial: string;
  distancia: string;
  redePremium: string;
};

const VAZIO: Valores = { rankingPdq: "", preferencial: "", distancia: "", redePremium: "" };

const OPCOES = [
  { value: "", label: "Não aplicar." },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4" },
];

export function OrdenacaoGuiaMedico() {
  const [valores, setValores] = useState<Valores>({ ...VAZIO });
  const [confirmados, setConfirmados] = useState<Valores>({ ...VAZIO });
  const [editando, setEditando] = useState(false);
  const [historicoOpen, setHistoricoOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const alterado = useMemo(
    () => JSON.stringify(valores) !== JSON.stringify(confirmados),
    [valores, confirmados]
  );

  const setCampo = (campo: keyof Valores, value: string) => {
    setValores((prev) => ({ ...prev, [campo]: value }));
  };

  const limpar = () => {
    setValores({ ...VAZIO });
  };

  const validar = (): boolean => {
    const preenchidos = [valores.rankingPdq, valores.preferencial, valores.distancia, valores.redePremium].filter(Boolean);
    if (new Set(preenchidos).size !== preenchidos.length) {
      toast.error(
        "Não é permitido repetir a mesma posição para mais de um critério. Ajuste a numeração informada."
      );
      return false;
    }
    return true;
  };

  const alterar = () => {
    if (!editando) {
      setEditando(true);
      return;
    }
    if (!validar()) return;

    const rotulos: Record<keyof Valores, string> = {
      rankingPdq: "Ranking PDQ",
      preferencial: "Preferencial",
      distancia: "Distância",
      redePremium: "Rede Premium",
    };

    const novos: HistoricoItem[] = [];
    (Object.keys(valores) as (keyof Valores)[]).forEach((k) => {
      if (valores[k] !== confirmados[k]) {
        novos.push({
          id: `${Date.now()}-${k}`,
          dataHora: formatarDataHora(),
          usuario: "Administrador do Sistema",
          campo: rotulos[k],
          valorAnterior: confirmados[k],
          valorAtual: valores[k],
        });
      }
    });

    if (novos.length > 0) {
      gravarHistorico(HIST_KEY, novos);
      toast.success("Ordenação salva com sucesso.");
    } else {
      toast.message("Sem alterações.");
    }

    setConfirmados({ ...valores });
    setEditando(false);
  };

  const abrirHistorico = () => {
    setHistorico(lerHistorico(HIST_KEY).slice(0, 10));
    setHistoricoOpen(true);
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
            <GmBtn onClick={alterar} title="Alterar" disabled={editando && !alterado}>
              <Save className="w-3.5 h-3.5" />
              {editando ? "Salvar" : "Alterar"}
            </GmBtn>
          </>
        }
        right={
          <GmBtn onClick={abrirHistorico} title="Histórico">
            <History className="w-3.5 h-3.5" />
            Histórico
          </GmBtn>
        }
      />

      <GmSection title="Definição da Prioridade">
        <GmField label="Ranking PDQ">
          <select
            value={valores.rankingPdq}
            disabled={!editando}
            onChange={(e) => setCampo("rankingPdq", e.target.value)}
          >
            {OPCOES.map((o) => (
              <option key={o.value || "na"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </GmField>

        <GmField label="Preferencial">
          <select
            value={valores.preferencial}
            disabled={!editando}
            onChange={(e) => setCampo("preferencial", e.target.value)}
          >
            {OPCOES.map((o) => (
              <option key={o.value || "na"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </GmField>

        <GmField label="Distância">
          <select
            value={valores.distancia}
            disabled={!editando}
            onChange={(e) => setCampo("distancia", e.target.value)}
          >
            {OPCOES.map((o) => (
              <option key={o.value || "na"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </GmField>

        <GmField label="Rede Premium">
          <select
            value={valores.redePremium}
            disabled={!editando}
            onChange={(e) => setCampo("redePremium", e.target.value)}
          >
            {OPCOES.map((o) => (
              <option key={o.value || "na"} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </GmField>

        <GmHelp>
          Defina a ordem de prioridade dos critérios utilizados no Guia Médico. Cada campo pode
          receber os valores 1, 2, 3, 4 ou &quot;Não aplicar.&quot;. Os valores 1, 2, 3 e 4 não podem se
          repetir entre os campos.
        </GmHelp>
      </GmSection>

      <GmHistoricoModal open={historicoOpen} onClose={() => setHistoricoOpen(false)} itens={historico} />
    </GmPage>
  );
}
