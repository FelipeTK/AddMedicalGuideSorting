import { useEffect, useMemo, useState } from "react";

type Tipo = "1" | "2" | "3";
type Sexo = "M" | "F" | "A" | "";

type Origem = { cod: string; nome: string };

type Formulario = {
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

type Linha = Record<string, string>;

const ROMANOS = ["I", "II", "III", "IV", "V"];

function semAcento(valor: string) {
  return valor.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function marcado(valor: string | undefined) {
  return (valor ?? "").trim().toUpperCase() === "S";
}

function parseCsv(texto: string): Linha[] {
  const linhas: string[][] = [];
  let atual = "";
  let campos: string[] = [];
  let aspas = false;

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"') {
        if (texto[i + 1] === '"') {
          atual += '"';
          i++;
        } else {
          aspas = false;
        }
      } else {
        atual += c;
      }
      continue;
    }
    if (c === '"') aspas = true;
    else if (c === ";") {
      campos.push(atual);
      atual = "";
    } else if (c === "\n") {
      campos.push(atual);
      linhas.push(campos);
      campos = [];
      atual = "";
    } else if (c !== "\r") {
      atual += c;
    }
  }
  if (atual.length > 0 || campos.length > 0) {
    campos.push(atual);
    linhas.push(campos);
  }

  const cabecalho = linhas[0] ?? [];
  return linhas.slice(1).filter((linha) => linha.some((campo) => campo.trim() !== "")).map((linha) => {
    const registro: Linha = {};
    cabecalho.forEach((coluna, indice) => {
      registro[coluna] = (linha[indice] ?? "").trim();
    });
    return registro;
  });
}

function tipoDe(valor: string): Tipo {
  if (valor === "2" || valor === "3") return valor;
  return "1";
}

function formularioDe(linha: Linha): Formulario {
  const niveis: Formulario["niveis"] = [
    marcado(linha.IND_NIVEL_1),
    marcado(linha.IND_NIVEL_2),
    marcado(linha.IND_NIVEL_3),
    marcado(linha.IND_NIVEL_4),
    marcado(linha.IND_NIVEL_5),
  ];
  const sexo = linha.IND_SEXO;
  return {
    codigo: linha.COD_ESPECIALIDADE,
    nome: linha.NOME_ESPECIALIDADE,
    tipo: tipoDe(linha.IND_TIPO),
    anestesiologia: marcado(linha.IND_ANESTESIOLOGIA),
    opme: marcado(linha.IND_ANALISE_OPME),
    ghi: marcado(linha.IND_PERMITE_IMPRESSAO_GHI),
    pericia: marcado(linha.IND_PERICIA),
    odonto: marcado(linha.IND_ODONTOLOGICO),
    origem: linha.COD_ORIGEM ?? "",
    sexo: sexo === "M" || sexo === "F" || sexo === "A" ? sexo : "",
    idadeDe: linha.IND_IDADE_DE ?? "",
    idadeAte: linha.IND_IDADE_ATE ?? "",
    ptu400: linha.COD_ESPECIALIDADE_PTU_400 ?? "",
    ptu410: linha.COD_ESPECIALIDADE_PTU_410 ?? "",
    ptu500: linha.COD_ESPECIALIDADE_PTU ?? "",
    ptu1200: linha.COD_ESPECIALIDADE_PTU_1200 ?? "",
    dimensionamento: marcado(linha.IND_DIMENSIONAMENTO),
    agrupar: linha.COD_ESPECIALIDADE_AGR ?? "",
    tipoImpressao: linha.IND_TIPO_IMPRESSAO === "1" || linha.IND_TIPO_IMPRESSAO === "2" ? linha.IND_TIPO_IMPRESSAO : "",
    ordem: linha.NUM_ORDEM_IMPRESSAO ?? "",
    nomeGuia: linha.NOM_ESPECIALIDADE_GUIA ?? "",
    cbo: linha.COD_CBO ?? "",
    nomeCbo: linha.NOME_CBO ?? "",
    observacao: linha.TXT_OBSERVACAO ?? "",
    difNivel: niveis.some(Boolean),
    niveis,
    pai: "",
    vinculoAtivo: "S",
  };
}

function formularioNovo(codigo: string): Formulario {
  return {
    codigo,
    nome: "",
    tipo: "1",
    anestesiologia: false,
    opme: false,
    ghi: false,
    pericia: false,
    odonto: false,
    origem: "",
    sexo: "",
    idadeDe: "",
    idadeAte: "",
    ptu400: "",
    ptu410: "",
    ptu500: "",
    ptu1200: "",
    dimensionamento: false,
    agrupar: "",
    tipoImpressao: "",
    ordem: "",
    nomeGuia: "",
    cbo: "",
    nomeCbo: "",
    observacao: "",
    difNivel: false,
    niveis: [false, false, false, false, false],
    pai: "",
    vinculoAtivo: "S",
  };
}

function Lupa() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="6.5" cy="6.5" r="4.2" fill="#e8f1ff" stroke="#2d6cb5" strokeWidth="1.4" />
      <path d="M9.6 9.6 L13.4 13.4" stroke="#d0892b" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function EspecialidadePrestador() {
  const [linhas, setLinhas] = useState<Linha[]>([]);
  const [origens, setOrigens] = useState<Origem[]>([]);
  const [nomesNivel, setNomesNivel] = useState<string[]>([
    "Nome do Nível I",
    "Nome do Nível II",
    "Nome do Nível III",
    "Nome do Nível IV",
    "Nome do Nível V",
  ]);
  const [codigo, setCodigo] = useState("");
  const [form, setForm] = useState<Formulario | null>(null);
  const [msg, setMsg] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [popup, setPopup] = useState(false);
  const [filtroCod, setFiltroCod] = useState("");
  const [filtroNome, setFiltroNome] = useState("");
  const [buscaCod, setBuscaCod] = useState("");
  const [buscaNome, setBuscaNome] = useState("");

  useEffect(() => {
    let ativo = true;
    fetch("/especialidades.csv")
      .then((resposta) => {
        if (!resposta.ok) throw new Error("csv");
        return resposta.text();
      })
      .then((texto) => {
        if (!ativo) return;
        const registros = parseCsv(texto);
        setLinhas(registros);
        const primeira = registros[0];
        if (primeira) {
          setNomesNivel([
            primeira.NOME_NIVEL_1 || "Nome do Nível I",
            primeira.NOME_NIVEL_2 || "Nome do Nível II",
            primeira.NOME_NIVEL_3 || "Nome do Nível III",
            primeira.NOME_NIVEL_4 || "Nome do Nível IV",
            primeira.NOME_NIVEL_5 || "Nome do Nível V",
          ]);
          const catalogo = (primeira.LISTA_ORIGEM ?? "")
            .split(" || ")
            .map((item) => {
              const sep = item.indexOf(" - ");
              if (sep < 0) return null;
              return { cod: item.slice(0, sep).trim(), nome: item.slice(sep + 3).trim() };
            })
            .filter((item): item is Origem => !!item && item.cod !== "");
          setOrigens(catalogo);
        }
      })
      .catch(() => {
        if (ativo) setMsg("Não foi possível carregar as especialidades.");
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  const localizar = (valor: string) => {
    const alvo = valor.trim();
    const exato = linhas.find((linha) => linha.COD_ESPECIALIDADE === alvo);
    if (exato) return exato;
    const numero = Number(alvo);
    if (alvo !== "" && !Number.isNaN(numero)) {
      return linhas.find((linha) => Number(linha.COD_ESPECIALIDADE) === numero);
    }
    return undefined;
  };

  const abrir = (valor: string) => {
    const alvo = valor.trim();
    if (alvo === "") {
      setForm(null);
      setCodigo("");
      setMsg("");
      return;
    }
    if (Number(alvo) === 0) {
      setForm(null);
      setCodigo("");
      setMsg("Código Inválido.");
      return;
    }
    const linha = localizar(alvo);
    if (!linha) {
      setForm(formularioNovo(alvo));
      setCodigo(alvo);
      setMsg("");
      return;
    }
    const carregado = formularioDe(linha);
    setForm(carregado);
    setCodigo(carregado.codigo);
    setMsg("");
  };

  const alterar = (parcial: Partial<Formulario>) => {
    setForm((atual) => (atual ? { ...atual, ...parcial } : atual));
  };

  const principais = useMemo(
    () =>
      linhas
        .filter((linha) => linha.IND_TIPO === "1" && linha.COD_ESPECIALIDADE !== form?.codigo)
        .slice()
        .sort((a, b) => a.NOME_ESPECIALIDADE.localeCompare(b.NOME_ESPECIALIDADE, "pt-BR")),
    [linhas, form?.codigo]
  );

  const resultadoPopup = useMemo(() => {
    const cod = semAcento(buscaCod.trim());
    const nome = semAcento(buscaNome.trim());
    return linhas.filter((linha) => {
      const okCod = !cod || semAcento(linha.COD_ESPECIALIDADE).includes(cod);
      const okNome = !nome || semAcento(linha.NOME_ESPECIALIDADE).includes(nome);
      return okCod && okNome;
    });
  }, [linhas, buscaCod, buscaNome]);

  const pesquisarPopup = () => {
    setBuscaCod(filtroCod);
    setBuscaNome(filtroNome);
  };

  const selecionarPopup = (linha: Linha) => {
    setPopup(false);
    abrir(linha.COD_ESPECIALIDADE);
  };

  const restantes = 1000 - (form?.observacao.length ?? 0);

  return (
    <div className="hes-page">
      <div className="hes-title">Especialidades</div>
      <div className="hes-box">
        {msg ? <div className="hes-msg">{msg}</div> : null}
        <table>
          <tbody>
            <tr>
              <td className="hes-label">Código:</td>
              <td>
                <input
                  type="text"
                  className="hes-cod"
                  value={codigo}
                  maxLength={4}
                  onChange={(e) => setCodigo(e.target.value.replace(/\D/g, ""))}
                  onBlur={() => {
                    if (form && codigo.trim() === form.codigo) return;
                    abrir(codigo);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      abrir(codigo);
                    }
                  }}
                />
                {form ? null : (
                  <button
                    type="button"
                    className="hes-lupa"
                    title="Pesquisar Especialidade"
                    aria-label="Pesquisar Especialidade"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setFiltroCod("");
                      setFiltroNome("");
                      setBuscaCod("");
                      setBuscaNome("");
                      setPopup(true);
                    }}
                  >
                    <Lupa />
                  </button>
                )}
              </td>
            </tr>
            <tr>
              <td className="hes-label">Descrição:</td>
              <td>
                <input
                  type="text"
                  className="hes-desc"
                  maxLength={100}
                  disabled={!form}
                  value={form?.nome ?? ""}
                  onChange={(e) => alterar({ nome: e.target.value })}
                />
              </td>
            </tr>
          </tbody>
        </table>

        {carregando ? <div className="hes-restantes">Carregando especialidades...</div> : null}

        {form ? (
          <>
            <fieldset>
              <legend>Características</legend>
              <table>
                <tbody>
                  <tr>
                    <td className="hes-check">
                      <label>
                        <input
                          type="checkbox"
                          checked={form.anestesiologia}
                          onChange={(e) => alterar({ anestesiologia: e.target.checked })}
                        />
                        Anestesiologia
                      </label>
                    </td>
                    <td className="hes-check">
                      <label>
                        <input
                          type="checkbox"
                          checked={form.opme}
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
                          checked={form.ghi}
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
                          checked={form.pericia}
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
                          checked={form.odonto}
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
                        value={form.origem}
                        onChange={(e) => alterar({ origem: e.target.value })}
                      >
                        <option value="" />
                        {origens.map((origem) => (
                          <option key={origem.cod} value={origem.cod}>
                            {origem.cod} - {origem.nome}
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
                            checked={form.tipo === valor}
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

            {form.tipo === "3" ? (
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
                          value={form.pai}
                          onChange={(e) => alterar({ pai: e.target.value })}
                        >
                          <option value="" />
                          {principais.map((item) => (
                            <option key={item.COD_ESPECIALIDADE} value={item.COD_ESPECIALIDADE}>
                              {item.COD_ESPECIALIDADE} - {item.NOME_ESPECIALIDADE}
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
                            checked={form.vinculoAtivo === "S"}
                            onChange={() => alterar({ vinculoAtivo: "S" })}
                          />
                          Ativo
                        </label>
                        <label style={{ marginLeft: 18 }}>
                          <input
                            type="radio"
                            name="ind_vinculo_ativo"
                            checked={form.vinculoAtivo === "N"}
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
                            checked={form.sexo === valor}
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
                <input                  type="text"                  className="hes-short"
                  maxLength={3}
                  value={form.idadeDe}
                  onChange={(e) => alterar({ idadeDe: e.target.value.replace(/\D/g, "") })}
                />{" "}
                até{" "}
                <input                  type="text"                  className="hes-short"
                  maxLength={3}
                  value={form.idadeAte}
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
                      ["ptu400", "Especialidade PTU A400 (Anexo A,L):", form.ptu400],
                      ["ptu410", "Especialidade PTU A410 (Anexo W2):", form.ptu410],
                      ["ptu500", "Especialidade PTU A500 (Anexo A):", form.ptu500],
                      ["ptu1200", "Especialidade PTU A1200 (Anexo A):", form.ptu1200],
                    ] as const
                  ).map(([campo, rotulo, valor]) => (
                    <tr key={campo}>
                      <td className="hes-label">{rotulo}</td>
                      <td>
                        <input                          type="text"                          className="hes-short"
                          maxLength={3}
                          value={valor}
                          onChange={(e) => alterar({ [campo]: e.target.value.replace(/\D/g, "") })}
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
                          checked={form.dimensionamento}
                          onChange={(e) =>
                            alterar({
                              dimensionamento: e.target.checked,
                              agrupar: e.target.checked ? form.agrupar : "",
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
                        disabled={!form.dimensionamento}
                        value={form.agrupar}
                        onChange={(e) => alterar({ agrupar: e.target.value })}
                      >
                        <option value="" />
                        {linhas
                          .filter((linha) => linha.COD_ESPECIALIDADE !== form.codigo)
                          .map((linha) => (
                            <option key={linha.COD_ESPECIALIDADE} value={linha.COD_ESPECIALIDADE}>
                              {linha.NOME_ESPECIALIDADE}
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
                        value={form.tipoImpressao}
                        onChange={(e) =>
                          alterar({ tipoImpressao: e.target.value as Formulario["tipoImpressao"] })
                        }
                      >
                        <option value="" />
                        <option value="1">Não será exibido</option>
                        <option value="2">Será exibido</option>
                      </select>
                      <span style={{ marginLeft: 12 }}>Ordem Apresentação:</span>{" "}
                      <input                        type="text"                        className="hes-short"
                        maxLength={3}
                        value={form.ordem}
                        onChange={(e) => alterar({ ordem: e.target.value.replace(/\D/g, "") })}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="hes-label">Nome:</td>
                    <td>
                      <input
                        type="text"
                        className="hes-nome-guia"
                        maxLength={100}
                        value={form.nomeGuia}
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
                      <input                        type="text"                        className="hes-cbo"
                        maxLength={6}
                        value={form.cbo}
                        onChange={(e) => alterar({ cbo: e.target.value.replace(/\D/g, "") })}
                      />
                      <input type="text" className="hes-cbo-nome" readOnly disabled value={form.nomeCbo} />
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
                  value={form.observacao}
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
                    checked={form.difNivel}
                    onChange={(e) =>
                      alterar({
                        difNivel: e.target.checked,
                        niveis: e.target.checked ? form.niveis : [false, false, false, false, false],
                      })
                    }
                  />
                  Possui diferenciação por nível
                </label>
              </legend>
              {nomesNivel.map((nome, indice) => (
                <div className="hes-nivel" key={nome}>
                  <label>
                    <input
                      type="checkbox"
                      disabled={!form.difNivel}
                      checked={form.niveis[indice]}
                      onChange={(e) => {
                        const niveis = [...form.niveis] as Formulario["niveis"];
                        niveis[indice] = e.target.checked;
                        alterar({ niveis });
                      }}
                    />
                    Nível {ROMANOS[indice]} - {nome}
                  </label>
                </div>
              ))}
            </fieldset>
          </>
        ) : null}
      </div>

      {popup ? (
        <div className="hes-popup-mask" role="presentation">
          <div className="hes-popup" role="dialog" aria-label="Pesquisar Especialidade">
            <div className="hes-popup-bar">
              <span>Pesquisar Especialidade</span>
              <button type="button" aria-label="Fechar" onClick={() => setPopup(false)}>
                ×
              </button>
            </div>
            <div className="hes-popup-body">
              <table>
                <tbody>
                  <tr>
                    <td className="hes-label">Código:</td>
                    <td>
                      <input                        type="text"                        className="hes-cod"
                        value={filtroCod}
                        maxLength={4}
                        onChange={(e) => setFiltroCod(e.target.value.replace(/\D/g, ""))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") pesquisarPopup();
                        }}
                      />
                    </td>
                  </tr>
                  <tr>
                    <td className="hes-label">Descrição:</td>
                    <td>
                      <input                        type="text"                        className="hes-desc"
                        value={filtroNome}
                        onChange={(e) => setFiltroNome(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") pesquisarPopup();
                        }}
                      />
                      <button type="button" className="hes-pesq" onClick={pesquisarPopup}>
                        Pesquisar
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="hes-popup-grid">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: 90 }}>Código</th>
                      <th>Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultadoPopup.length === 0 ? (
                      <tr>
                        <td colSpan={2}>Nenhum registro encontrado.</td>
                      </tr>
                    ) : (
                      resultadoPopup.map((linha) => (
                        <tr key={linha.COD_ESPECIALIDADE} onClick={() => selecionarPopup(linha)}>
                          <td>{linha.COD_ESPECIALIDADE}</td>
                          <td>{linha.NOME_ESPECIALIDADE}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
