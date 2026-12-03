import { useState } from "react";
import { toast } from "sonner";
import {
  Download,
  Eraser,
  History,
  Plus,
  Save,
  Search,
  Upload,
  AlertTriangle,
} from "lucide-react";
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

const HIST_KEY = "historico-obs-prest-rede-guia-medico";

type VinculoRede = {
  codigo: number;
  rede: string;
  endereco: string;
  observacao: string;
  inicioVig: string;
  fimVig: string;
};

const TITULOS = ["Plantão 24h", "Atendimento pediátrico", "Exames laboratoriais"];
const REDES = ["Rede Básica", "Rede Especializada", "Rede Hospitalar"];

export function ObservacoesPrestadorRede() {
  const [codPrestador, setCodPrestador] = useState("");
  const [nomePrestador, setNomePrestador] = useState("");
  const [carregado, setCarregado] = useState(false);

  const [titulo, setTitulo] = useState("");
  const [criticidade, setCriticidade] = useState("");
  const [status, setStatus] = useState<"A" | "I">("A");
  const [obsA400, setObsA400] = useState("");
  const [dtIni, setDtIni] = useState("");
  const [dtFim, setDtFim] = useState("");

  const [vinculos, setVinculos] = useState<VinculoRede[]>([]);
  const [seq, setSeq] = useState(1);
  const [modalVinc, setModalVinc] = useState(false);
  const [editVinc, setEditVinc] = useState<VinculoRede | null>(null);
  const [formRede, setFormRede] = useState("");
  const [formEndereco, setFormEndereco] = useState("");
  const [formObs, setFormObs] = useState("");
  const [formIni, setFormIni] = useState("");
  const [formFim, setFormFim] = useState("");

  const [modalExpira, setModalExpira] = useState(false);
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const limpar = () => {
    setCodPrestador("");
    setNomePrestador("");
    setCarregado(false);
    setTitulo("");
    setCriticidade("");
    setStatus("A");
    setObsA400("");
    setDtIni("");
    setDtFim("");
    setVinculos([]);
  };

  const continuar = () => {
    if (!codPrestador.trim()) {
      toast.error("Informe o prestador.");
      return;
    }
    setNomePrestador(`Prestador ${codPrestador.trim()}`);
    setCarregado(true);
    setTitulo("Plantão 24h");
    setCriticidade("2");
    setStatus("A");
    setObsA400("");
    setDtIni("");
    setDtFim("");
    setVinculos([
      {
        codigo: 1,
        rede: "Rede Básica",
        endereco: "Rua Exemplo, 100 - Centro",
        observacao: "Atendimento preferencial",
        inicioVig: "01/01/2026",
        fimVig: "31/12/2026",
      },
    ]);
    setSeq(2);
    toast.success("Prestador carregado.");
  };

  const salvar = () => {
    if (!carregado) {
      toast.error("Selecione um prestador e clique em Continuar.");
      return;
    }
    if (!titulo || !criticidade) {
      toast.error("Preencha Título e Criticidade.");
      return;
    }
    gravarHistorico(HIST_KEY, [
      {
        id: `${Date.now()}-salvar`,
        dataHora: formatarDataHora(),
        usuario: "Administrador do Sistema",
        campo: `Prestador ${codPrestador}`,
        valorAnterior: "",
        valorAtual: `Título=${titulo}; Criticidade=${criticidade}; Status=${status}`,
      },
    ]);
    toast.success("Observações salvas com sucesso.");
  };

  const abrirVinculo = (item?: VinculoRede) => {
    if (item) {
      setEditVinc(item);
      setFormRede(item.rede);
      setFormEndereco(item.endereco);
      setFormObs(item.observacao);
      setFormIni(item.inicioVig);
      setFormFim(item.fimVig);
    } else {
      setEditVinc(null);
      setFormRede("");
      setFormEndereco("");
      setFormObs("");
      setFormIni("");
      setFormFim("");
    }
    setModalVinc(true);
  };

  const salvarVinculo = () => {
    if (!formRede || !formEndereco || !formObs) {
      toast.error("Preencha rede, endereço e observação.");
      return;
    }
    if (editVinc) {
      setVinculos((prev) =>
        prev.map((v) =>
          v.codigo === editVinc.codigo
            ? {
                ...v,
                rede: formRede,
                endereco: formEndereco,
                observacao: formObs,
                inicioVig: formIni,
                fimVig: formFim,
              }
            : v
        )
      );
    } else {
      const codigo = seq;
      setSeq((n) => n + 1);
      setVinculos((prev) => [
        ...prev,
        {
          codigo,
          rede: formRede,
          endereco: formEndereco,
          observacao: formObs,
          inicioVig: formIni,
          fimVig: formFim,
        },
      ]);
    }
    setModalVinc(false);
    toast.success("Vínculo salvo.");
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
            <GmBtn onClick={salvar}>
              <Save className="w-3.5 h-3.5" />
              Salvar
            </GmBtn>
            <GmBtn onClick={continuar}>Continuar</GmBtn>
            <GmBtn onClick={() => toast.message("Importação (protótipo).")}>
              <Upload className="w-3.5 h-3.5" />
              Importar
            </GmBtn>
            <GmBtn onClick={() => toast.message("Exportação (protótipo).")}>
              <Download className="w-3.5 h-3.5" />
              Exportar
            </GmBtn>
            <GmBtn onClick={() => setModalExpira(true)}>
              <AlertTriangle className="w-3.5 h-3.5" />
              Observações a Expirar
            </GmBtn>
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

      <GmSection title="Buscar Prestador e Vínculo de Observação">
        <div className="gm-prestador-busca">
          <span className="gm-prestador-label">
            Prestador<span className="gm-required">*</span>
          </span>
          <input
            className="gm-cod"
            value={codPrestador}
            maxLength={15}
            onChange={(e) => setCodPrestador(e.target.value)}
          />
          <GmBtn title="Pesquisar prestador" onClick={continuar}>
            <Search className="w-3.5 h-3.5" />
          </GmBtn>
          <input className="gm-nome" value={nomePrestador} disabled readOnly />
        </div>
      </GmSection>

      <GmSection title="Definições das Observações" hidden={!carregado}>
        <GmField label="Título da Observação" required wide>
          <select value={titulo} onChange={(e) => setTitulo(e.target.value)}>
            <option value="">Selecione...</option>
            {TITULOS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Criticidade" required>
          <select value={criticidade} onChange={(e) => setCriticidade(e.target.value)}>
            <option value="">Selecione...</option>
            <option value="1">Baixa</option>
            <option value="2">Média</option>
            <option value="3">Alta</option>
          </select>
        </GmField>
        <GmField label="Status" required>
          <div className="gm-control-box">
            <label className="gm-radio-inline">
              <input type="radio" checked={status === "A"} onChange={() => setStatus("A")} /> Ativo
            </label>
            <label className="gm-radio-inline">
              <input type="radio" checked={status === "I"} onChange={() => setStatus("I")} /> Inativo
            </label>
          </div>
        </GmField>
      </GmSection>

      <GmSection title="Observação Prestador A400" hidden={!carregado}>
        <div className="gm-field-full">
          <label className="control-label" htmlFor="txtRelObsA400">
            Observação do Prestador A400:
          </label>
          <textarea
            id="txtRelObsA400"
            className="gm-textarea"
            rows={5}
            maxLength={4000}
            value={obsA400}
            onChange={(e) => setObsA400(e.target.value)}
          />
        </div>
        <div className="gm-field-full" style={{ marginTop: 12 }}>
          <label>Período de Vigência da Observação do Prestador A400:</label>
          <div className="gm-periodo-row" style={{ marginTop: 6 }}>
            <input
              placeholder="dd/mm/aaaa"
              maxLength={10}
              value={dtIni}
              onChange={(e) => setDtIni(e.target.value)}
            />
            <span>a</span>
            <input
              placeholder="dd/mm/aaaa"
              maxLength={10}
              value={dtFim}
              onChange={(e) => setDtFim(e.target.value)}
            />
          </div>
        </div>
      </GmSection>

      <GmSection
        title="Observação Guia Médico x Rede x Endereço"
        hidden={!carregado}
        headerRight={
          <GmBtn onClick={() => abrirVinculo()}>
            <Plus className="w-3.5 h-3.5" />
            Adicionar Vínculo
          </GmBtn>
        }
      >
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Rede Atendimento</th>
                <th>Endereço</th>
                <th>Observação</th>
                <th>Início Vig</th>
                <th>Fim Vig</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {vinculos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="gm-empty">
                    Nenhum vínculo cadastrado.
                  </td>
                </tr>
              ) : (
                vinculos.map((v) => (
                  <tr key={v.codigo}>
                    <td>{v.codigo}</td>
                    <td>{v.rede}</td>
                    <td>{v.endereco}</td>
                    <td>{v.observacao}</td>
                    <td>{v.inicioVig}</td>
                    <td>{v.fimVig}</td>
                    <td className="gm-actions">
                      <button type="button" className="gm-link" onClick={() => abrirVinculo(v)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        className="gm-link gm-link-danger"
                        onClick={() =>
                          setVinculos((prev) => prev.filter((x) => x.codigo !== v.codigo))
                        }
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
      </GmSection>

      <GmModal
        open={modalVinc}
        onClose={() => setModalVinc(false)}
        title={editVinc ? "Editar Vínculo" : "Adicionar Vínculo"}
        footer={
          <>
            <GmBtn onClick={salvarVinculo}>Salvar</GmBtn>
            <GmBtn onClick={() => setModalVinc(false)}>Voltar</GmBtn>
          </>
        }
      >
        <GmField label="Rede Atendimento" required wide>
          <select value={formRede} onChange={(e) => setFormRede(e.target.value)}>
            <option value="">Selecione...</option>
            {REDES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Endereço" required wide>
          <input value={formEndereco} onChange={(e) => setFormEndereco(e.target.value)} />
        </GmField>
        <div className="gm-field-full">
          <label>Observação:</label>
          <textarea
            className="gm-textarea"
            rows={3}
            value={formObs}
            onChange={(e) => setFormObs(e.target.value)}
          />
        </div>
        <div className="gm-periodo-row" style={{ marginTop: 10 }}>
          <input
            placeholder="Início vig."
            value={formIni}
            onChange={(e) => setFormIni(e.target.value)}
          />
          <span>a</span>
          <input placeholder="Fim vig." value={formFim} onChange={(e) => setFormFim(e.target.value)} />
        </div>
      </GmModal>

      <GmModal
        open={modalExpira}
        onClose={() => setModalExpira(false)}
        title="Observações a Expirar"
        large
        footer={<GmBtn onClick={() => setModalExpira(false)}>Fechar</GmBtn>}
      >
        <GmHelp>Lista simulada de observações próximas do fim da vigência.</GmHelp>
        <div className="gm-table-wrap" style={{ marginTop: 10 }}>
          <table className="gm-table">
            <thead>
              <tr>
                <th>Prestador</th>
                <th>Observação</th>
                <th>Fim Vigência</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>97503725</td>
                <td>Atendimento preferencial</td>
                <td>31/12/2026</td>
              </tr>
            </tbody>
          </table>
        </div>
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
