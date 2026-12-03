import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Eraser, History, Plus, Save } from "lucide-react";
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

const HIST_KEY = "historico-raio-guia-medico";

const UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

const MUNICIPIOS_POR_UF: Record<string, string[]> = {
  SP: ["São Paulo", "Campinas", "Santos", "Ribeirão Preto", "Sorocaba"],
  RJ: ["Rio de Janeiro", "Niterói", "Petrópolis", "Nova Iguaçu", "Volta Redonda"],
  MG: ["Belo Horizonte", "Uberlândia", "Contagem", "Juiz de Fora", "Betim"],
  ES: ["Vitória", "Vila Velha", "Serra", "Cariacica", "Linhares"],
  BA: ["Salvador", "Feira de Santana", "Vitória da Conquista", "Camaçari", "Ilhéus"],
  PR: ["Curitiba", "Londrina", "Maringá", "Ponta Grossa", "Cascavel"],
  SC: ["Florianópolis", "Joinville", "Blumenau", "Chapecó", "Criciúma"],
  RS: ["Porto Alegre", "Caxias do Sul", "Pelotas", "Canoas", "Santa Maria"],
};

type ExcecaoUf = { codigo: number; uf: string; raioFiltro: string; raioOrdenacao: string };
type ExcecaoMun = {
  codigo: number;
  uf: string;
  municipio: string;
  raioFiltro: string;
  raioOrdenacao: string;
};

function inteiroPositivo(v: string) {
  return /^\d+$/.test(v.trim()) && Number(v) > 0;
}

export function DefinicaoRaioGuiaMedico() {
  const [editando, setEditando] = useState(false);
  const [raioFiltro, setRaioFiltro] = useState("50");
  const [raioOrdenacao, setRaioOrdenacao] = useState("40");
  const [salvoFiltro, setSalvoFiltro] = useState("50");
  const [salvoOrdenacao, setSalvoOrdenacao] = useState("40");
  const [excecoesUf, setExcecoesUf] = useState<ExcecaoUf[]>([
    { codigo: 1, uf: "SP", raioFiltro: "30", raioOrdenacao: "25" },
    { codigo: 2, uf: "RJ", raioFiltro: "25", raioOrdenacao: "20" },
  ]);
  const [excecoesMun, setExcecoesMun] = useState<ExcecaoMun[]>([
    { codigo: 1, uf: "SP", municipio: "São Paulo", raioFiltro: "20", raioOrdenacao: "15" },
  ]);
  const [seqUf, setSeqUf] = useState(3);
  const [seqMun, setSeqMun] = useState(2);

  const [modalUf, setModalUf] = useState(false);
  const [modalMun, setModalMun] = useState(false);
  const [editUf, setEditUf] = useState<ExcecaoUf | null>(null);
  const [editMun, setEditMun] = useState<ExcecaoMun | null>(null);
  const [formUf, setFormUf] = useState("");
  const [formRaioUf, setFormRaioUf] = useState("");
  const [formOrdUf, setFormOrdUf] = useState("");
  const [formUfMun, setFormUfMun] = useState("");
  const [formMun, setFormMun] = useState("");
  const [formRaioMun, setFormRaioMun] = useState("");
  const [formOrdMun, setFormOrdMun] = useState("");

  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const municipios = useMemo(() => MUNICIPIOS_POR_UF[formUfMun] || [], [formUfMun]);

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
    setRaioFiltro(salvoFiltro);
    setRaioOrdenacao(salvoOrdenacao);
    setEditando(false);
  };

  const alterar = () => {
    if (!editando) {
      setEditando(true);
      return;
    }
    if (!inteiroPositivo(raioFiltro) || !inteiroPositivo(raioOrdenacao)) {
      toast.error("Informe raios inteiros positivos.");
      return;
    }
    if (Number(raioOrdenacao) > Number(raioFiltro)) {
      toast.error("O raio de ordenação não pode ser maior que o raio do filtro.");
      return;
    }
    if (raioFiltro !== salvoFiltro) {
      registrar("Raio do Filtro (KM)", salvoFiltro, raioFiltro);
    }
    if (raioOrdenacao !== salvoOrdenacao) {
      registrar("Raio de Ordenação (KM)", salvoOrdenacao, raioOrdenacao);
    }
    setSalvoFiltro(raioFiltro);
    setSalvoOrdenacao(raioOrdenacao);
    setEditando(false);
    toast.success("Raios salvos com sucesso.");
  };

  const abrirUf = (item?: ExcecaoUf) => {
    if (item) {
      setEditUf(item);
      setFormUf(item.uf);
      setFormRaioUf(item.raioFiltro);
      setFormOrdUf(item.raioOrdenacao);
    } else {
      setEditUf(null);
      setFormUf("");
      setFormRaioUf("");
      setFormOrdUf("");
    }
    setModalUf(true);
  };

  const salvarUf = () => {
    if (!formUf) {
      toast.error("Selecione a UF.");
      return;
    }
    if (!inteiroPositivo(formRaioUf) || !inteiroPositivo(formOrdUf)) {
      toast.error("Informe raios inteiros positivos.");
      return;
    }
    if (Number(formOrdUf) > Number(formRaioUf)) {
      toast.error("O raio de ordenação não pode ser maior que o raio do filtro.");
      return;
    }
    const duplicada = excecoesUf.some((e) => e.uf === formUf && e.codigo !== editUf?.codigo);
    if (duplicada) {
      toast.error("Já existe exceção para esta UF.");
      return;
    }
    if (editUf) {
      registrar(`Exceção UF ${editUf.uf}`, `${editUf.raioFiltro}/${editUf.raioOrdenacao}`, `${formRaioUf}/${formOrdUf}`);
      setExcecoesUf((prev) =>
        prev.map((e) =>
          e.codigo === editUf.codigo
            ? { ...e, uf: formUf, raioFiltro: formRaioUf, raioOrdenacao: formOrdUf }
            : e
        )
      );
    } else {
      const codigo = seqUf;
      setSeqUf((n) => n + 1);
      setExcecoesUf((prev) => [
        ...prev,
        { codigo, uf: formUf, raioFiltro: formRaioUf, raioOrdenacao: formOrdUf },
      ]);
      registrar(`Exceção UF ${formUf}`, "", `${formRaioUf}/${formOrdUf}`);
    }
    setModalUf(false);
    toast.success("Exceção por UF salva.");
  };

  const abrirMun = (item?: ExcecaoMun) => {
    if (item) {
      setEditMun(item);
      setFormUfMun(item.uf);
      setFormMun(item.municipio);
      setFormRaioMun(item.raioFiltro);
      setFormOrdMun(item.raioOrdenacao);
    } else {
      setEditMun(null);
      setFormUfMun("");
      setFormMun("");
      setFormRaioMun("");
      setFormOrdMun("");
    }
    setModalMun(true);
  };

  const salvarMun = () => {
    if (!formUfMun || !formMun) {
      toast.error("Informe UF e município.");
      return;
    }
    if (!inteiroPositivo(formRaioMun) || !inteiroPositivo(formOrdMun)) {
      toast.error("Informe raios inteiros positivos.");
      return;
    }
    if (Number(formOrdMun) > Number(formRaioMun)) {
      toast.error("O raio de ordenação não pode ser maior que o raio do filtro.");
      return;
    }
    const duplicada = excecoesMun.some(
      (e) => e.uf === formUfMun && e.municipio === formMun && e.codigo !== editMun?.codigo
    );
    if (duplicada) {
      toast.error("Já existe exceção para este município.");
      return;
    }
    if (editMun) {
      registrar(
        `Exceção Município ${editMun.municipio}`,
        `${editMun.raioFiltro}/${editMun.raioOrdenacao}`,
        `${formRaioMun}/${formOrdMun}`
      );
      setExcecoesMun((prev) =>
        prev.map((e) =>
          e.codigo === editMun.codigo
            ? {
                ...e,
                uf: formUfMun,
                municipio: formMun,
                raioFiltro: formRaioMun,
                raioOrdenacao: formOrdMun,
              }
            : e
        )
      );
    } else {
      const codigo = seqMun;
      setSeqMun((n) => n + 1);
      setExcecoesMun((prev) => [
        ...prev,
        {
          codigo,
          uf: formUfMun,
          municipio: formMun,
          raioFiltro: formRaioMun,
          raioOrdenacao: formOrdMun,
        },
      ]);
      registrar(`Exceção Município ${formMun}`, "", `${formRaioMun}/${formOrdMun}`);
    }
    setModalMun(false);
    toast.success("Exceção por município salva.");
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
            <GmBtn onClick={alterar}>
              <Save className="w-3.5 h-3.5" />
              {editando ? "Salvar" : "Alterar"}
            </GmBtn>
          </>
        }
        right={
          <GmBtn
            onClick={() => {
              setHistorico(lerHistorico(HIST_KEY).slice(0, 10));
              setHistOpen(true);
            }}
          >
            <History className="w-3.5 h-3.5" />
            Histórico
          </GmBtn>
        }
      />

      <GmSection title="Raios de abrangência (obrigatório)">
        <div className="gm-row">
          <div className="gm-col-6">
            <GmField label="Raio do Filtro (KM)" required>
              <input
                value={raioFiltro}
                disabled={!editando}
                maxLength={6}
                onChange={(e) => setRaioFiltro(e.target.value.replace(/\D/g, ""))}
              />
            </GmField>
          </div>
          <div className="gm-col-6">
            <GmField label="Raio de Ordenação (KM)" required>
              <input
                value={raioOrdenacao}
                disabled={!editando}
                maxLength={6}
                onChange={(e) => setRaioOrdenacao(e.target.value.replace(/\D/g, ""))}
              />
            </GmField>
          </div>
        </div>
        <GmHelp>
          O raio de ordenação não pode ser maior que o raio do filtro. Estes valores são utilizados
          quando não houver configuração específica por UF ou Município.
        </GmHelp>
      </GmSection>

      <GmSection
        title="Exceções por UF"
        headerRight={
          <GmBtn onClick={() => abrirUf()}>
            <Plus className="w-3.5 h-3.5" />
            Nova Exceção
          </GmBtn>
        }
      >
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>UF</th>
                <th>Raio Filtro (KM)</th>
                <th>Raio Ordenação (KM)</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {excecoesUf.length === 0 ? (
                <tr>
                  <td colSpan={5} className="gm-empty">
                    Nenhuma exceção cadastrada.
                  </td>
                </tr>
              ) : (
                excecoesUf.map((e) => (
                  <tr key={e.codigo}>
                    <td>{e.codigo}</td>
                    <td>{e.uf}</td>
                    <td>{e.raioFiltro} KM</td>
                    <td>{e.raioOrdenacao} KM</td>
                    <td className="gm-actions">
                      <button type="button" className="gm-link" onClick={() => abrirUf(e)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        className="gm-link gm-link-danger"
                        onClick={() => {
                          setExcecoesUf((prev) => prev.filter((x) => x.codigo !== e.codigo));
                          registrar(`Exceção UF ${e.uf}`, `${e.raioFiltro}/${e.raioOrdenacao}`, "");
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
      </GmSection>

      <GmSection
        title="Exceções por Município (Maior Prioridade)"
        headerRight={
          <GmBtn onClick={() => abrirMun()}>
            <Plus className="w-3.5 h-3.5" />
            Nova Exceção
          </GmBtn>
        }
      >
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>UF</th>
                <th>Município</th>
                <th>Raio Filtro (KM)</th>
                <th>Raio Ordenação (KM)</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {excecoesMun.length === 0 ? (
                <tr>
                  <td colSpan={6} className="gm-empty">
                    Nenhuma exceção cadastrada.
                  </td>
                </tr>
              ) : (
                excecoesMun.map((e) => (
                  <tr key={e.codigo}>
                    <td>{e.codigo}</td>
                    <td>{e.uf}</td>
                    <td>{e.municipio}</td>
                    <td>{e.raioFiltro} KM</td>
                    <td>{e.raioOrdenacao} KM</td>
                    <td className="gm-actions">
                      <button type="button" className="gm-link" onClick={() => abrirMun(e)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        className="gm-link gm-link-danger"
                        onClick={() => {
                          setExcecoesMun((prev) => prev.filter((x) => x.codigo !== e.codigo));
                          registrar(
                            `Exceção Município ${e.municipio}`,
                            `${e.raioFiltro}/${e.raioOrdenacao}`,
                            ""
                          );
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
      </GmSection>

      <GmModal
        open={modalUf}
        onClose={() => setModalUf(false)}
        title={editUf ? "Editar Exceção por UF" : "Nova Exceção por UF"}
        footer={
          <>
            <GmBtn onClick={salvarUf}>Salvar</GmBtn>
            <GmBtn onClick={() => setModalUf(false)}>Voltar</GmBtn>
          </>
        }
      >
        <GmField label="UF" required>
          <select value={formUf} onChange={(e) => setFormUf(e.target.value)}>
            <option value="">Selecione...</option>
            {UFS.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Raio do Filtro (KM)" required>
          <input
            value={formRaioUf}
            maxLength={6}
            onChange={(e) => setFormRaioUf(e.target.value.replace(/\D/g, ""))}
          />
        </GmField>
        <GmField label="Raio de Ordenação (KM)" required>
          <input
            value={formOrdUf}
            maxLength={6}
            onChange={(e) => setFormOrdUf(e.target.value.replace(/\D/g, ""))}
          />
        </GmField>
      </GmModal>

      <GmModal
        open={modalMun}
        onClose={() => setModalMun(false)}
        title={editMun ? "Editar Exceção por Município" : "Nova Exceção por Município"}
        footer={
          <>
            <GmBtn onClick={salvarMun}>Salvar</GmBtn>
            <GmBtn onClick={() => setModalMun(false)}>Voltar</GmBtn>
          </>
        }
      >
        <GmField label="UF" required>
          <select
            value={formUfMun}
            onChange={(e) => {
              setFormUfMun(e.target.value);
              setFormMun("");
            }}
          >
            <option value="">Selecione...</option>
            {UFS.map((uf) => (
              <option key={uf} value={uf}>
                {uf}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Município" required wide>
          <select value={formMun} onChange={(e) => setFormMun(e.target.value)} disabled={!formUfMun}>
            <option value="">Selecione...</option>
            {municipios.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </GmField>
        <GmField label="Raio do Filtro (KM)" required>
          <input
            value={formRaioMun}
            maxLength={6}
            onChange={(e) => setFormRaioMun(e.target.value.replace(/\D/g, ""))}
          />
        </GmField>
        <GmField label="Raio de Ordenação (KM)" required>
          <input
            value={formOrdMun}
            maxLength={6}
            onChange={(e) => setFormOrdMun(e.target.value.replace(/\D/g, ""))}
          />
        </GmField>
      </GmModal>

      <GmHistoricoModal open={histOpen} onClose={() => setHistOpen(false)} itens={historico} />
    </GmPage>
  );
}
