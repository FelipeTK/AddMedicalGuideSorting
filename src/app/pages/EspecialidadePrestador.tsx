import { useEffect, useState } from "react";
import { ArrowLeft, FilePlus, Save, Trash2 } from "lucide-react";

type Tipo = "1" | "2" | "3";
type Sexo = "M" | "F" | "A";

type Especialidade = {
  codigo: string;
  nome: string;
  tipo: Tipo;
  anestesiologia: boolean;
  opme: boolean;
  ghi: boolean;
  pericia: boolean;
  odonto: boolean;
  origem: string;
  sexo: Sexo;
  idadeDe: string;
  idadeAte: string;
  ptu400: string;
  ptu410: string;
  ptu500: string;
  ptu1200: string;
  dimensionamento: boolean;
  agrupar: string;
  tipoImpressao: "" | "1" | "2";
  ordem: string;
  nomeGuia: string;
  cbo: string;
  nomeCbo: string;
  observacao: string;
  difNivel: boolean;
  niveis: [boolean, boolean, boolean, boolean, boolean];
  pai: string;
  vinculoAtivo: "S" | "N";
};

const ORIGENS = [
  { value: "CFM", label: "CFM - Conselho Federal de Medicina" },
  { value: "CRO", label: "CRO - Conselho Regional de Odontologia" },
  { value: "COREN", label: "COREN - Conselho Regional de Enfermagem" },
];

const NIVEIS = [
  "Nível I - Nome do Nível I",
  "Nível II - Nome do Nível II",
  "Nível III - Nome do Nível III",
  "Nível IV - Nome do Nível IV",
  "Nível V - Nome do Nível V",
];

function registro(
  parcial: Pick<Especialidade, "codigo" | "nome" | "tipo"> & Partial<Especialidade>
): Especialidade {
  return {
    anestesiologia: false,
    opme: false,
    ghi: false,
    pericia: false,
    odonto: false,
    origem: "CFM",
    sexo: "A",
    idadeDe: "",
    idadeAte: "",
    ptu400: "",
    ptu410: "",
    ptu500: "",
    ptu1200: "",
    dimensionamento: false,
    agrupar: "",
    tipoImpressao: "2",
    ordem: "",
    nomeGuia: parcial.nome,
    cbo: "",
    nomeCbo: "",
    observacao: "",
    difNivel: false,
    niveis: [false, false, false, false, false],
    pai: "",
    vinculoAtivo: "S",
    ...parcial,
  };
}

const INICIAL: Especialidade[] = [
  registro({
    codigo: "71",
    nome: "Acupuntura",
    tipo: "1",
    ghi: true,
    ptu400: "71",
    ptu410: "1",
    ptu500: "71",
    ptu1200: "71",
    nomeGuia: "Acupuntura",
    cbo: "225105",
    nomeCbo: "Médico acupunturista",
    difNivel: true,
    niveis: [true, true, true, true, true],
  }),
  registro({
    codigo: "44",
    nome: "Ortopedia e Traumatologia",
    tipo: "1",
    ptu400: "44",
    nomeGuia: "Ortopedia e Traumatologia",
  }),
  registro({
    codigo: "13",
    nome: "Dermatologia",
    tipo: "1",
    nomeGuia: "Dermatologia",
  }),
  registro({
    codigo: "20",
    nome: "Cardiologia",
    tipo: "1",
    nomeGuia: "Cardiologia",
  }),
  registro({
    codigo: "402",
    nome: "Ortopedia - Mão, punho e antebraço",
    tipo: "3",
    pai: "44",
    vinculoAtivo: "S",
    nomeGuia: "Ortopedia - Mão, punho e antebraço",
  }),
  registro({
    codigo: "600",
    nome: "Generalista",
    tipo: "3",
    pai: "",
    vinculoAtivo: "N",
    nomeGuia: "Generalista",
  }),
];

export function EspecialidadePrestador() {
  const [catalogo, setCatalogo] = useState<Especialidade[]>(INICIAL);
  const [aberto, setAberto] = useState("71");
  const [codDigitado, setCodDigitado] = useState("71");

  const atual = catalogo.find((r) => r.codigo === aberto) ?? catalogo[0];

  useEffect(() => {
    setCodDigitado(atual.codigo);
  }, [atual.codigo]);

  const principais = catalogo
    .filter((r) => r.tipo === "1" && r.codigo !== atual.codigo)
    .slice()
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const alterar = (parcial: Partial<Especialidade>) => {
    setCatalogo((prev) =>
      prev.map((r) => (r.codigo === atual.codigo ? { ...r, ...parcial } : r))
    );
  };

  const carregarCodigo = () => {
    const codigo = codDigitado.trim();
    const found = catalogo.find((r) => r.codigo === codigo);
    if (found) {
      setAberto(found.codigo);
      return;
    }
    setCodDigitado(atual.codigo);
  };

  const restantes = 1000 - atual.observacao.length;

  return (
    <div className="hes-page">
      <div className="hes-actions">
        <button type="button" title="Voltar" aria-label="Voltar">
          <ArrowLeft size={16} />
        </button>
        <button type="button" title="Salvar" aria-label="Salvar">
          <Save size={16} />
        </button>
        <button type="button" title="Incluir" aria-label="Incluir">
          <FilePlus size={16} />
        </button>
        <button type="button" title="Excluir" aria-label="Excluir">
          <Trash2 size={16} />
        </button>
      </div>

      <div className="hes-title">Especialidades</div>

      <div className="hes-box">
        <table>
          <tbody>
            <tr>
              <td className="hes-label">Código:</td>
              <td>
                <input
                  className="hes-cod"
                  value={codDigitado}
                  maxLength={4}
                  onChange={(e) => setCodDigitado(e.target.value.replace(/\D/g, ""))}
                  onBlur={carregarCodigo}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      carregarCodigo();
                    }
                  }}
                />
              </td>
            </tr>
            <tr>
              <td className="hes-label">Descrição:</td>
              <td>
                <input
                  className="hes-desc"
                  maxLength={100}
                  value={atual.nome}
                  onChange={(e) => alterar({ nome: e.target.value })}
                />
              </td>
            </tr>
          </tbody>
        </table>

        <fieldset>
          <legend>Características</legend>
          <table>
            <tbody>
              <tr>
                <td className="hes-check">
                  <label>
                    <input
                      type="checkbox"
                      checked={atual.anestesiologia}
                      onChange={(e) => alterar({ anestesiologia: e.target.checked })}
                    />
                    Anestesiologia
                  </label>
                </td>
                <td className="hes-check">
                  <label>
                    <input
                      type="checkbox"
                      checked={atual.opme}
                      onChange={(e) => alterar({ opme: e.target.checked })}
                    />
                    Exibe na análise de OPME
                  </label>
                </td>
              </tr>
              <tr>
                <td className="hes-check" colSpan={2}>
                  <label>
                    <input
                      type="checkbox"
                      checked={atual.ghi}
                      onChange={(e) => alterar({ ghi: e.target.checked })}
                    />
                    Permite impressão de guia de honorários individuais?
                  </label>
                </td>
              </tr>
              <tr>
                <td className="hes-check" colSpan={2}>
                  <label>
                    <input
                      type="checkbox"
                      checked={atual.pericia}
                      onChange={(e) => alterar({ pericia: e.target.checked })}
                    />
                    Permite Perícia?
                  </label>
                </td>
              </tr>
              <tr>
                <td className="hes-check" colSpan={2}>
                  <label>
                    <input
                      type="checkbox"
                      checked={atual.odonto}
                      onChange={(e) => alterar({ odonto: e.target.checked })}
                    />
                    Odontologia
                  </label>
                </td>
              </tr>
            </tbody>
          </table>
        </fieldset>

        <fieldset>
          <legend>Tipo</legend>
          <table>
            <tbody>
              <tr>
                <td className="hes-label">Origem:</td>
                <td>
                  <select
                    className="hes-origem"
                    value={atual.origem}
                    onChange={(e) => alterar({ origem: e.target.value })}
                  >
                    <option value="" />
                    {ORIGENS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
          <table className="hes-radios">
            <tbody>
              <tr>
                {(
                  [
                    ["1", "Especialidade"],
                    ["2", "Área de Atuação"],
                    ["3", "Outros"],
                  ] as const
                ).map(([valor, rotulo]) => (
                  <td key={valor}>
                    <label>
                      <input
                        type="radio"
                        name="ind_tipo"
                        checked={atual.tipo === valor}
                        onChange={() => alterar({ tipo: valor })}
                      />
                      {rotulo}
                    </label>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </fieldset>

        {atual.tipo === "3" ? (
          <fieldset>
            <legend>Subespecialidade</legend>
            <table>
              <tbody>
                <tr>
                  <td className="hes-label">Especialidade principal:</td>
                  <td>
                    <select
                      className="hes-principal"
                      aria-label="Especialidade principal"
                      value={atual.pai}
                      onChange={(e) => alterar({ pai: e.target.value })}
                    >
                      <option value="" />
                      {principais.map((p) => (
                        <option key={p.codigo} value={p.codigo}>
                          {p.codigo} - {p.nome}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
                <tr>
                  <td />
                  <td className="hes-check">
                    <label>
                      <input
                        type="radio"
                        name="ind_vinculo_ativo"
                        checked={atual.vinculoAtivo === "S"}
                        onChange={() => alterar({ vinculoAtivo: "S" })}
                      />
                      Ativo
                    </label>
                    <label style={{ marginLeft: 18 }}>
                      <input
                        type="radio"
                        name="ind_vinculo_ativo"
                        checked={atual.vinculoAtivo === "N"}
                        onChange={() => alterar({ vinculoAtivo: "N" })}
                      />
                      Inativo
                    </label>
                  </td>
                </tr>
              </tbody>
            </table>
          </fieldset>
        ) : null}

        <fieldset>
          <legend>Sexo</legend>
          <table className="hes-radios">
            <tbody>
              <tr>
                {(
                  [
                    ["M", "Masculino"],
                    ["F", "Feminino"],
                    ["A", "Ambos"],
                  ] as const
                ).map(([valor, rotulo]) => (
                  <td key={valor}>
                    <label>
                      <input
                        type="radio"
                        name="ind_sexo"
                        checked={atual.sexo === valor}
                        onChange={() => alterar({ sexo: valor })}
                      />
                      {rotulo}
                    </label>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </fieldset>

        <fieldset>
          <legend>Limite de idade (em anos)</legend>
          <div style={{ padding: "4px 8px" }}>
            De{" "}
            <input
              className="hes-short"
              maxLength={3}
              value={atual.idadeDe}
              onChange={(e) => alterar({ idadeDe: e.target.value.replace(/\D/g, "") })}
            />{" "}
            até{" "}
            <input
              className="hes-short"
              maxLength={3}
              value={atual.idadeAte}
              onChange={(e) => alterar({ idadeAte: e.target.value.replace(/\D/g, "") })}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend>PTU</legend>
          <table>
            <tbody>
              {(
                [
                  ["ptu400", "Especialidade PTU A400 (Anexo A,L):", atual.ptu400],
                  ["ptu410", "Especialidade PTU A410 (Anexo W2):", atual.ptu410],
                  ["ptu500", "Especialidade PTU A500 (Anexo A):", atual.ptu500],
                  ["ptu1200", "Especialidade PTU A1200 (Anexo A):", atual.ptu1200],
                ] as const
              ).map(([campo, rotulo, valor]) => (
                <tr key={campo}>
                  <td className="hes-label">{rotulo}</td>
                  <td>
                    <input
                      className="hes-short"
                      maxLength={3}
                      value={valor}
                      onChange={(e) =>
                        alterar({ [campo]: e.target.value.replace(/\D/g, "") })
                      }
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </fieldset>

        <fieldset>
          <legend>Suficiência de Rede</legend>
          <table>
            <tbody>
              <tr>
                <td className="hes-check" colSpan={2}>
                  <label>
                    <input
                      type="checkbox"
                      checked={atual.dimensionamento}
                      onChange={(e) =>
                        alterar({
                          dimensionamento: e.target.checked,
                          agrupar: e.target.checked ? atual.agrupar : "",
                        })
                      }
                    />
                    Utiliza no dimensionamento
                  </label>
                </td>
              </tr>
              <tr>
                <td className="hes-label">Agrupar na especialidade</td>
                <td>
                  <select
                    disabled={!atual.dimensionamento}
                    value={atual.agrupar}
                    onChange={(e) => alterar({ agrupar: e.target.value })}
                  >
                    <option value="" />
                    {catalogo
                      .filter((r) => r.codigo !== atual.codigo)
                      .map((r) => (
                        <option key={r.codigo} value={r.codigo}>
                          {r.nome}
                        </option>
                      ))}
                  </select>
                </td>
              </tr>
            </tbody>
          </table>
        </fieldset>

        <fieldset>
          <legend>Guia Médico</legend>
          <table>
            <tbody>
              <tr>
                <td className="hes-label">Tipo:</td>
                <td>
                  <select
                    value={atual.tipoImpressao}
                    onChange={(e) =>
                      alterar({ tipoImpressao: e.target.value as Especialidade["tipoImpressao"] })
                    }
                  >
                    <option value="" />
                    <option value="1">Não será exibido</option>
                    <option value="2">Será exibido</option>
                  </select>
                  <span style={{ marginLeft: 12 }}>Ordem Apresentação:</span>{" "}
                  <input
                    className="hes-short"
                    maxLength={3}
                    value={atual.ordem}
                    onChange={(e) => alterar({ ordem: e.target.value.replace(/\D/g, "") })}
                  />
                </td>
              </tr>
              <tr>
                <td className="hes-label">Nome:</td>
                <td>
                  <input
                    className="hes-nome-guia"
                    maxLength={100}
                    value={atual.nomeGuia}
                    onChange={(e) => alterar({ nomeGuia: e.target.value })}
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </fieldset>

        <fieldset>
          <table>
            <tbody>
              <tr>
                <td className="hes-label">CBO-S:</td>
                <td>
                  <input
                    className="hes-cbo"
                    maxLength={6}
                    value={atual.cbo}
                    onChange={(e) => alterar({ cbo: e.target.value.replace(/\D/g, "") })}
                  />
                  <input className="hes-cbo-nome" readOnly disabled value={atual.nomeCbo} />
                </td>
              </tr>
            </tbody>
          </table>
        </fieldset>

        <fieldset>
          <legend>Observação</legend>
          <div style={{ padding: "4px 8px" }}>
            <textarea
              cols={80}
              rows={4}
              maxLength={1000}
              value={atual.observacao}
              onChange={(e) => alterar({ observacao: e.target.value.slice(0, 1000) })}
            />
            <div className="hes-restantes">{restantes} caracteres restantes</div>
          </div>
        </fieldset>

        <fieldset>
          <legend>
            <label>
              <input
                type="checkbox"
                checked={atual.difNivel}
                onChange={(e) =>
                  alterar({
                    difNivel: e.target.checked,
                    niveis: e.target.checked
                      ? atual.niveis
                      : [false, false, false, false, false],
                  })
                }
              />
              Possui diferenciação por nível
            </label>
          </legend>
          {NIVEIS.map((rotulo, indice) => (
            <div className="hes-nivel" key={rotulo}>
              <label>
                <input
                  type="checkbox"
                  disabled={!atual.difNivel}
                  checked={atual.niveis[indice]}
                  onChange={(e) => {
                    const niveis = [...atual.niveis] as Especialidade["niveis"];
                    niveis[indice] = e.target.checked;
                    alterar({ niveis });
                  }}
                />
                {rotulo}
              </label>
            </div>
          ))}
        </fieldset>
      </div>
    </div>
  );
}
