import { useMemo, useState, type ChangeEvent } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { toast } from "sonner";
import { History, Plus, Search, X, Trash2, Upload, Download, BookOpen, Pencil } from "lucide-react";
import { useObservacoesPrestadorRede } from "./ObservacoesPrestadorRedeContext";
import type { CriticidadeObservacao, Prestador, Rede, VinculoObservacao } from "./observacoesPrestadorRedeShared";
import {
  OBSERVACAO_TEXTO_POR_PRESTADOR_ID,
  OBSERVACOES_MOCK,
  PRESTADORES_MOCK,
  REDES_MOCK,
  codEnderecoPrestadorDoVinculo,
  codigoObservacaoDoVinculo,
  codigoRedeDoVinculo,
  codigoSequencialDoVinculo,
  dataFimGuiaMedicoExibicao,
  dataFimPrestadorExibicao,
  dataInicioGuiaMedicoExibicao,
  dataInicioPrestadorExibicao,
  formatarDataPtBr,
  observacaoGuiaMedicoNaGrade,
  textoObservacaoPrestadorDoVinculo,
  textoPrestadorNaGrade,
  tituloContextoPrestadorNaGrade,
  vinculoSemObservacaoGm,
} from "./observacoesPrestadorRedeShared";

type LinhaRascunhoGuia = {
  id: string;
  observacaoId: string;
  observacaoTitulo: string;
  observacaoDescricao: string;
  redeId: string | null;
  redeNome: string;
  endereco: string;
  /** ISO yyyy-mm-dd (valor do input type="date") */
  dataInicio: string;
  dataFim: string;
};

/** Fluxo do segundo modal (observação GM): novo rascunho, editar linha do rascunho ou editar linha no modal Editar vínculo */
type GuiaModal2Contexto = "rascunho-nova" | "rascunho-edicao" | "vinculo-edicao";

function toInputDateIso(d: Date | null): string {
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Converte input date (yyyy-mm-dd) em Date meio-dia; string vazia → null (vigência em aberto). */
function parseDataVigenciaFimInput(iso: string): Date | null {
  const t = iso.trim();
  if (!t) return null;
  const d = new Date(`${t}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function ObservacoesPrestadorRede() {
  const navigate = useNavigate();
  const { vinculos, setVinculos, registrarHistorico } = useObservacoesPrestadorRede();

  const [buscaAplicada, setBuscaAplicada] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [modoFiltroVinculo, setModoFiltroVinculo] = useState<"" | "todos" | "selecionar">("");
  const [modoFiltroRede, setModoFiltroRede] = useState<"" | "todos" | "selecionar">("");
  const [modoFiltroPrestador, setModoFiltroPrestador] = useState<"" | "todos" | "selecionar">("");
  const [modoFiltroObservacao, setModoFiltroObservacao] = useState<"" | "todos" | "selecionar">("");
  const [modoFiltroVigencia, setModoFiltroVigencia] = useState<"" | "todos" | "periodo">("");
  const [filtroVigenciaDataInicio, setFiltroVigenciaDataInicio] = useState("");
  const [filtroVigenciaDataFim, setFiltroVigenciaDataFim] = useState("");
  /** Só usado quando há prestador específico no filtro: "todos" ou texto do endereço */
  const [filtroEnderecoPrestador, setFiltroEnderecoPrestador] = useState<"todos" | string>("todos");
  const [vinculoFiltroSelecionado, setVinculoFiltroSelecionado] = useState("");
  const [redeFiltroSelecionada, setRedeFiltroSelecionada] = useState<Rede | null>(null);
  const [prestadorFiltroSelecionado, setPrestadorFiltroSelecionado] = useState<Prestador | null>(null);
  const [observacaoFiltroSelecionada, setObservacaoFiltroSelecionada] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalNovoPrestadorId, setModalNovoPrestadorId] = useState("");
  const [modalNovoCriticidade, setModalNovoCriticidade] = useState<CriticidadeObservacao | "">("");
  const [modalNovoTituloGuia, setModalNovoTituloGuia] = useState("");
  const [modalNovoDescPrestador, setModalNovoDescPrestador] = useState("");
  const [modalNovoDataInicio, setModalNovoDataInicio] = useState("");
  const [modalNovoDataFim, setModalNovoDataFim] = useState("");
  const [linhasRascunhoGuia, setLinhasRascunhoGuia] = useState<LinhaRascunhoGuia[]>([]);

  const [isModalAddObsGuiaOpen, setIsModalAddObsGuiaOpen] = useState(false);
  const [guiaModal2Contexto, setGuiaModal2Contexto] = useState<GuiaModal2Contexto>("rascunho-nova");
  const [guiaModal2LinhaEditandoId, setGuiaModal2LinhaEditandoId] = useState<string | null>(null);
  const [guiaModal2ObsId, setGuiaModal2ObsId] = useState("");
  const [guiaModal2RedeId, setGuiaModal2RedeId] = useState<string>("");
  const [guiaModal2Endereco, setGuiaModal2Endereco] = useState<string>("Todos");
  const [guiaModal2DataInicio, setGuiaModal2DataInicio] = useState("");
  const [guiaModal2DataFim, setGuiaModal2DataFim] = useState("");

  const [popupRedeAberto, setPopupRedeAberto] = useState(false);
  const [popupPrestadorAberto, setPopupPrestadorAberto] = useState(false);
  const [popupVinculoAberto, setPopupVinculoAberto] = useState(false);
  const [buscaPopupRede, setBuscaPopupRede] = useState("");
  const [buscaPopupPrestador, setBuscaPopupPrestador] = useState("");
  const [buscaPopupVinculo, setBuscaPopupVinculo] = useState("");

  const [isModalImportOpen, setIsModalImportOpen] = useState(false);
  const [isModalBuscaAvancadaOpen, setIsModalBuscaAvancadaOpen] = useState(false);

  const [modalGuiaMedicoVinculo, setModalGuiaMedicoVinculo] = useState<VinculoObservacao | null>(null);
  const [modalEditVinculo, setModalEditVinculo] = useState<VinculoObservacao | null>(null);
  const [editVinculoDataInicio, setEditVinculoDataInicio] = useState("");
  const [editVinculoDataFim, setEditVinculoDataFim] = useState("");
  const [editVinculoDescPrestador, setEditVinculoDescPrestador] = useState("");
  const [editVinculoTituloPrestador, setEditVinculoTituloPrestador] = useState("");
  /** Grade de observações GM no modal Editar vínculo (normalmente uma linha). */
  const [editVinculoLinhasGm, setEditVinculoLinhasGm] = useState<LinhaRascunhoGuia[]>([]);

  const observacoesAtivas = OBSERVACOES_MOCK.filter((item) => item.ativo);

  const ultimos100Vinculos = useMemo(() => [...vinculos].slice(-100).reverse(), [vinculos]);

  const prestadorModalNovo = useMemo(
    () => PRESTADORES_MOCK.find((p) => p.id === modalNovoPrestadorId) ?? null,
    [modalNovoPrestadorId]
  );

  const prestadorParaModalGuia = useMemo(() => {
    if (guiaModal2Contexto === "vinculo-edicao") {
      if (modalEditVinculo?.prestadorId) {
        return PRESTADORES_MOCK.find((p) => p.id === modalEditVinculo.prestadorId) ?? null;
      }
      return null;
    }
    return prestadorModalNovo;
  }, [guiaModal2Contexto, modalEditVinculo, prestadorModalNovo]);

  const observacaoGuiaModal2 = useMemo(
    () => OBSERVACOES_MOCK.filter((item) => item.ativo).find((o) => o.id === guiaModal2ObsId),
    [guiaModal2ObsId]
  );

  const redesFiltradasPopup = useMemo(
    () =>
      REDES_MOCK.filter(
        (rede) =>
          rede.codigo.toLowerCase().includes(buscaPopupRede.toLowerCase()) ||
          rede.nome.toLowerCase().includes(buscaPopupRede.toLowerCase())
      ),
    [buscaPopupRede]
  );

  const prestadoresFiltradosPopup = useMemo(
    () =>
      PRESTADORES_MOCK.filter(
        (prestador) =>
          prestador.codigo.toLowerCase().includes(buscaPopupPrestador.toLowerCase()) ||
          prestador.nome.toLowerCase().includes(buscaPopupPrestador.toLowerCase())
      ),
    [buscaPopupPrestador]
  );

  const opcoesVinculo = useMemo(
    () => Array.from(new Set(vinculos.map((item) => item.id))),
    [vinculos]
  );

  const vinculosFiltradosPopup = useMemo(
    () => opcoesVinculo.filter((id) => id.toLowerCase().includes(buscaPopupVinculo.toLowerCase())),
    [opcoesVinculo, buscaPopupVinculo]
  );

  /** Verifica se o período de vigência [vIni, vFim] intercepta o intervalo do filtro [fIni, fFim]. */
  const vigenciaInterceptaPeriodo = (
    vIni: Date | null,
    vFim: Date | null,
    fIni: Date | null,
    fFim: Date | null
  ): boolean => {
    if (!vIni && !vFim) return false;
    if (fIni && vFim && vFim < fIni) return false;
    if (fFim && vIni && vIni > fFim) return false;
    return true;
  };

  // Lógica para filtrar vínculos baseado nos critérios da busca avançada
  const vinculosFiltrados = useMemo(() => {
    let resultado = vinculos;

    if (modoFiltroVinculo === "selecionar") {
      if (!vinculoFiltroSelecionado) return [];
      resultado = resultado.filter((v) => v.id === vinculoFiltroSelecionado);
    }

    if (modoFiltroRede === "selecionar") {
      if (!redeFiltroSelecionada) return [];
      resultado = resultado.filter((v) => v.redeId === redeFiltroSelecionada.id || v.redeId === null);
    }

    if (modoFiltroPrestador === "selecionar") {
      if (!prestadorFiltroSelecionado) return [];
      resultado = resultado.filter((v) => {
        if (v.prestadorId === null) return true;
        if (v.prestadorId !== prestadorFiltroSelecionado.id) return false;
        if (filtroEnderecoPrestador === "todos") return true;
        return v.endereco === filtroEnderecoPrestador;
      });
    }

    if (modoFiltroObservacao === "selecionar") {
      if (!observacaoFiltroSelecionada) return [];
      resultado = resultado.filter((v) => v.observacaoId === observacaoFiltroSelecionada);
    }

    if (modoFiltroVigencia === "periodo") {
      const fIni = filtroVigenciaDataInicio.trim()
        ? new Date(`${filtroVigenciaDataInicio.trim()}T12:00:00`)
        : null;
      const fFim = filtroVigenciaDataFim.trim()
        ? new Date(`${filtroVigenciaDataFim.trim()}T12:00:00`)
        : null;

      resultado = resultado.filter((v) => {
        const prestIni = dataInicioPrestadorExibicao(v);
        const prestFim = dataFimPrestadorExibicao(v);
        const gmIni = dataInicioGuiaMedicoExibicao(v);
        const gmFim = dataFimGuiaMedicoExibicao(v);

        const prestadorOk = vigenciaInterceptaPeriodo(prestIni, prestFim, fIni, fFim);
        const guiaOk = vigenciaInterceptaPeriodo(gmIni, gmFim, fIni, fFim);
        return prestadorOk || guiaOk;
      });
    }

    return resultado;
  }, [
    vinculos,
    modoFiltroVinculo,
    vinculoFiltroSelecionado,
    modoFiltroRede,
    redeFiltroSelecionada,
    modoFiltroPrestador,
    prestadorFiltroSelecionado,
    filtroEnderecoPrestador,
    modoFiltroObservacao,
    observacaoFiltroSelecionada,
    modoFiltroVigencia,
    filtroVigenciaDataInicio,
    filtroVigenciaDataFim,
  ]);

  // Filtro por código de vínculo (campo principal da tela)
  const [filtroId, setFiltroId] = useState("");

  const listaExibida = useMemo(() => {
    const idQ = filtroId.trim().toLowerCase();

    return vinculosFiltrados.filter((item) => {
      if (idQ && !item.id.toLowerCase().includes(idQ)) return false;
      return true;
    });
  }, [vinculosFiltrados, filtroId]);

  const ultimos100Exibicao = useMemo(() => {
    const q = filtroId.trim().toLowerCase();
    if (!q) return ultimos100Vinculos;
    return ultimos100Vinculos.filter((v) => v.id.toLowerCase().includes(q));
  }, [ultimos100Vinculos, filtroId]);

  const ITENS_POR_PAGINA = 6;
  const totalPaginas = Math.max(1, Math.ceil(listaExibida.length / ITENS_POR_PAGINA));
  const paginaSegura = Math.min(paginaAtual, totalPaginas);
  const inicioPagina = (paginaSegura - 1) * ITENS_POR_PAGINA;
  const fimPagina = inicioPagina + ITENS_POR_PAGINA;
  const listaPaginada = listaExibida.slice(inicioPagina, fimPagina);

  const abrirPopupRede = () => {
    setBuscaPopupRede("");
    setPopupRedeAberto(true);
  };

  const abrirPopupPrestador = () => {
    setBuscaPopupPrestador("");
    setPopupPrestadorAberto(true);
  };

  const abrirPopupVinculo = () => {
    setBuscaPopupVinculo("");
    setPopupVinculoAberto(true);
  };

  const selecionarRedePopup = (rede: Rede) => {
    setRedeFiltroSelecionada(rede);
    setPopupRedeAberto(false);
  };

  const selecionarPrestadorPopup = (prestador: Prestador) => {
    setPrestadorFiltroSelecionado(prestador);
    setFiltroEnderecoPrestador("todos");
    setPopupPrestadorAberto(false);
  };

  const selecionarVinculoPopup = (id: string) => {
    setVinculoFiltroSelecionado(id);
    setPopupVinculoAberto(false);
  };

  const abrirModalNovoVinculo = () => {
    setModalNovoPrestadorId("");
    setModalNovoCriticidade("");
    setModalNovoTituloGuia("");
    setModalNovoDescPrestador("");
    setModalNovoDataInicio("");
    setModalNovoDataFim("");
    setLinhasRascunhoGuia([]);
    setIsModalOpen(true);
  };

  const fecharModalNovoVinculo = () => {
    setIsModalOpen(false);
    setModalNovoPrestadorId("");
    setModalNovoCriticidade("");
    setModalNovoTituloGuia("");
    setModalNovoDescPrestador("");
    setModalNovoDataInicio("");
    setModalNovoDataFim("");
    setLinhasRascunhoGuia([]);
  };

  const abrirModalAdicionarObsGuia = () => {
    if (!modalNovoPrestadorId) {
      toast.error("Selecione o prestador primeiro.");
      return;
    }
    setGuiaModal2Contexto("rascunho-nova");
    setGuiaModal2LinhaEditandoId(null);
    setGuiaModal2ObsId("");
    setGuiaModal2RedeId("");
    setGuiaModal2Endereco("Todos");
    setGuiaModal2DataInicio("");
    setGuiaModal2DataFim("");
    setIsModalAddObsGuiaOpen(true);
  };

  const fecharModalAddObsGuia = () => {
    setIsModalAddObsGuiaOpen(false);
    setGuiaModal2Contexto("rascunho-nova");
    setGuiaModal2LinhaEditandoId(null);
  };

  const abrirModalEditarLinhaRascunho = (linha: LinhaRascunhoGuia) => {
    if (!modalNovoPrestadorId) return;
    setGuiaModal2Contexto("rascunho-edicao");
    setGuiaModal2LinhaEditandoId(linha.id);
    setGuiaModal2ObsId(linha.observacaoId);
    setGuiaModal2RedeId(linha.redeId ?? "");
    setGuiaModal2Endereco(linha.endereco);
    setGuiaModal2DataInicio(linha.dataInicio);
    setGuiaModal2DataFim(linha.dataFim);
    setIsModalAddObsGuiaOpen(true);
  };

  const abrirModalAdicionarObsGuiaEditVinculo = () => {
    if (!modalEditVinculo) return;
    if (editVinculoLinhasGm.length >= 1) {
      toast.error("Inclua apenas uma observação do Guia Médico por vínculo. Edite ou remova a linha atual.");
      return;
    }
    const v = modalEditVinculo;
    const gmIni = toInputDateIso(dataInicioGuiaMedicoExibicao(v));
    const gmFim = toInputDateIso(dataFimGuiaMedicoExibicao(v));
    setGuiaModal2Contexto("vinculo-edicao");
    setGuiaModal2LinhaEditandoId(null);
    setGuiaModal2ObsId("");
    setGuiaModal2RedeId("");
    setGuiaModal2Endereco("Todos");
    setGuiaModal2DataInicio(gmIni);
    setGuiaModal2DataFim(gmFim);
    setIsModalAddObsGuiaOpen(true);
  };

  const abrirModalEditarLinhaVinculoEdicao = (linha: LinhaRascunhoGuia) => {
    if (!modalEditVinculo) return;
    setGuiaModal2Contexto("vinculo-edicao");
    setGuiaModal2LinhaEditandoId(linha.id);
    setGuiaModal2ObsId(linha.observacaoId);
    setGuiaModal2RedeId(linha.redeId ?? "");
    setGuiaModal2Endereco(linha.endereco);
    setGuiaModal2DataInicio(linha.dataInicio || "");
    setGuiaModal2DataFim(linha.dataFim || "");
    setIsModalAddObsGuiaOpen(true);
  };

  const removerLinhaEditVinculoGm = (id: string) => {
    setEditVinculoLinhasGm((prev) => prev.filter((l) => l.id !== id));
  };

  const confirmarGuiaModal2 = () => {
    if (!guiaModal2ObsId) {
      toast.error("Selecione a observação do Guia Médico.");
      return;
    }
    if (!guiaModal2DataInicio.trim()) {
      toast.error("Informe data de início de vigência.");
      return;
    }
    const dIniVal = new Date(`${guiaModal2DataInicio}T12:00:00`);
    if (Number.isNaN(dIniVal.getTime())) {
      toast.error("Data de início inválida.");
      return;
    }
    const dFimVal = parseDataVigenciaFimInput(guiaModal2DataFim);
    if (guiaModal2DataFim.trim() && dFimVal === null) {
      toast.error("Data fim inválida.");
      return;
    }
    if (dFimVal && dFimVal < dIniVal) {
      toast.error("A data fim deve ser igual ou posterior à data início.");
      return;
    }
    const obs = OBSERVACOES_MOCK.find((o) => o.id === guiaModal2ObsId);
    if (!obs) return;
    const rede = guiaModal2RedeId === "" ? null : REDES_MOCK.find((r) => r.id === guiaModal2RedeId);

    let idLinha: string;
    if (guiaModal2Contexto === "rascunho-edicao" && guiaModal2LinhaEditandoId) {
      idLinha = guiaModal2LinhaEditandoId;
    } else if (guiaModal2Contexto === "vinculo-edicao") {
      if (!modalEditVinculo) return;
      idLinha = modalEditVinculo.id;
    } else {
      idLinha = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }

    const linha: LinhaRascunhoGuia = {
      id: idLinha,
      observacaoId: obs.id,
      observacaoTitulo: obs.titulo,
      observacaoDescricao: obs.descricao,
      redeId: rede?.id ?? null,
      redeNome: rede?.nome ?? "Todas as Redes",
      endereco: guiaModal2Endereco,
      dataInicio: guiaModal2DataInicio,
      dataFim: guiaModal2DataFim.trim(),
    };

    if (guiaModal2Contexto === "rascunho-nova") {
      setLinhasRascunhoGuia((prev) => [...prev, linha]);
    } else if (guiaModal2Contexto === "rascunho-edicao") {
      setLinhasRascunhoGuia((prev) => prev.map((l) => (l.id === idLinha ? linha : l)));
    } else if (guiaModal2Contexto === "vinculo-edicao") {
      setEditVinculoLinhasGm([linha]);
    }

    fecharModalAddObsGuia();
  };

  const removerLinhaRascunho = (id: string) => {
    setLinhasRascunhoGuia((prev) => prev.filter((l) => l.id !== id));
  };

  const confirmarSalvarVinculosGuiaMedico = () => {
    if (!modalNovoPrestadorId) {
      toast.error("Selecione um prestador.");
      return;
    }
    if (!modalNovoCriticidade) {
      toast.error("Selecione a criticidade.");
      return;
    }
    if (!modalNovoTituloGuia.trim()) {
      toast.error("Informe o título da observação.");
      return;
    }

    const prestador = PRESTADORES_MOCK.find((p) => p.id === modalNovoPrestadorId);
    if (!prestador) {
      toast.error("Prestador inválido.");
      return;
    }

    if (linhasRascunhoGuia.length === 0) {
      if (!modalNovoDataInicio.trim()) {
        toast.error("Informe data de início da vigência da observação do prestador.");
        return;
      }
      const dIni = new Date(`${modalNovoDataInicio}T12:00:00`);
      if (Number.isNaN(dIni.getTime())) {
        toast.error("Data de início inválida.");
        return;
      }
      const dFim = parseDataVigenciaFimInput(modalNovoDataFim);
      if (modalNovoDataFim.trim() && dFim === null) {
        toast.error("Data fim inválida.");
        return;
      }
      if (dFim && dFim < dIni) {
        toast.error("A data fim deve ser igual ou posterior à data início.");
        return;
      }
      const novo: VinculoObservacao = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        redeId: null,
        redeNome: "Todas as Redes",
        prestadorId: prestador.id,
        prestadorCodigoExibicao: prestador.codigo,
        prestadorNomeExibicao: prestador.nome,
        observacaoId: "",
        observacaoTitulo: "",
        observacaoDescricao: "",
        dataInicio: dIni,
        dataFim: dFim,
        endereco: "Todos",
        ativo: true,
        tituloGuiaMedico: modalNovoTituloGuia.trim(),
        semObservacaoGuiaMedico: true,
        observacaoPrestadorDescricao: modalNovoDescPrestador.trim() || undefined,
        dataInicioObservacaoPrestador: dIni,
        dataFimObservacaoPrestador: dFim,
        criticidade: modalNovoCriticidade,
      };
      const msg = validarBloqueioNovoVinculo(novo, vinculos);
      if (msg) {
        toast.error(msg);
        return;
      }
      setVinculos((prev) => [...prev, novo]);
      registrarHistorico(
        novo.prestadorNomeExibicao,
        "(sem observação Guia Médico)",
        novo.redeNome,
        "Inclusão de Vínculo"
      );
      fecharModalNovoVinculo();
      toast.success("Vínculo criado.");
      return;
    }

    const novos: VinculoObservacao[] = [];
    if (!modalNovoDataInicio.trim()) {
      toast.error("Informe data de início da vigência da observação do prestador.");
      return;
    }
    const dIniPrest = new Date(`${modalNovoDataInicio}T12:00:00`);
    if (Number.isNaN(dIniPrest.getTime())) {
      toast.error("Data de início (prestador) inválida.");
      return;
    }
    const dFimPrest = parseDataVigenciaFimInput(modalNovoDataFim);
    if (modalNovoDataFim.trim() && dFimPrest === null) {
      toast.error("Data fim (prestador) inválida.");
      return;
    }
    if (dFimPrest && dFimPrest < dIniPrest) {
      toast.error("Na vigência do prestador, a data fim deve ser igual ou posterior à data início.");
      return;
    }
    for (const linha of linhasRascunhoGuia) {
      if (!linha.dataInicio?.trim()) {
        toast.error("Todas as linhas da grade precisam de data de início de vigência.");
        return;
      }
      const dIni = new Date(`${linha.dataInicio}T12:00:00`);
      if (Number.isNaN(dIni.getTime())) {
        toast.error("Há linhas com data de início inválida.");
        return;
      }
      const dFim = parseDataVigenciaFimInput(linha.dataFim ?? "");
      if (linha.dataFim?.trim() && dFim === null) {
        toast.error("Há linhas com data fim inválida.");
        return;
      }
      if (dFim && dFim < dIni) {
        toast.error("Em uma das linhas, a data fim é anterior à data início.");
        return;
      }
      const novo: VinculoObservacao = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        redeId: linha.redeId,
        redeNome: linha.redeNome,
        prestadorId: prestador.id,
        prestadorCodigoExibicao: prestador.codigo,
        prestadorNomeExibicao: prestador.nome,
        observacaoId: linha.observacaoId,
        observacaoTitulo: linha.observacaoTitulo,
        observacaoDescricao: linha.observacaoDescricao,
        dataInicio: dIniPrest,
        dataFim: dFimPrest,
        endereco: linha.endereco,
        ativo: true,
        tituloGuiaMedico: modalNovoTituloGuia.trim(),
        semObservacaoGuiaMedico: false,
        observacaoPrestadorDescricao: modalNovoDescPrestador.trim() || undefined,
        dataInicioObservacaoGuiaMedico: dIni,
        dataFimObservacaoGuiaMedico: dFim,
        dataInicioObservacaoPrestador: dIniPrest,
        dataFimObservacaoPrestador: dFimPrest,
        criticidade: modalNovoCriticidade,
      };
      const msg = validarBloqueioNovoVinculo(novo, [...vinculos, ...novos]);
      if (msg) {
        toast.error(msg);
        return;
      }
      novos.push(novo);
    }

    setVinculos((prev) => [...prev, ...novos]);
    novos.forEach((n) =>
      registrarHistorico(n.prestadorNomeExibicao, n.observacaoDescricao, n.redeNome, "Inclusão de Vínculo")
    );
    fecharModalNovoVinculo();
    toast.success(`${novos.length} vínculo(s) criado(s).`);
  };

  const validarBloqueioNovoVinculo = (
    candidato: Pick<VinculoObservacao, "redeId" | "prestadorId" | "endereco">,
    listaAtual: VinculoObservacao[]
  ): string | null => {
    const existeGeral = listaAtual.some(
      (item) => item.redeId === null && item.prestadorId === null && item.endereco === "Todos"
    );
    if (existeGeral) {
      return "Já existe uma observação geral cadastrada para todos os beneficiários. Exclua o vínculo geral para cadastrar observações mais específicas.";
    }

    if (candidato.redeId !== null) {
      const existeRedeGeral = listaAtual.some(
        (item) => item.redeId === candidato.redeId && item.prestadorId === null && item.endereco === "Todos"
      );
      const tentativaMaisEspecifica = candidato.prestadorId !== null || candidato.endereco !== "Todos";
      if (existeRedeGeral && tentativaMaisEspecifica) {
        return "Já existe uma observação cadastrada para rede. Exclua o vínculo geral para cadastrar observação por prestador ou endereço.";
      }
    }

    if (candidato.redeId !== null && candidato.prestadorId !== null && candidato.endereco !== "Todos") {
      const existePrestadorTodosEnderecos = listaAtual.some(
        (item) =>
          item.redeId === candidato.redeId &&
          item.prestadorId === candidato.prestadorId &&
          item.endereco === "Todos"
      );
      if (existePrestadorTodosEnderecos) {
        return "Já existe uma observação cadastrada para rede e prestador em todos os endereços. Exclua o vínculo rede e prestador em todos os endereços para cadastrar por endereço.";
      }

      const existeMesmoEndereco = listaAtual.some(
        (item) =>
          item.redeId === candidato.redeId &&
          item.prestadorId === candidato.prestadorId &&
          item.endereco === candidato.endereco
      );
      if (existeMesmoEndereco) {
        return "Já existe uma observação cadastrada para esta rede, prestador e endereço.";
      }
    }

    const existeCombinacaoExata = listaAtual.some(
      (item) =>
        item.redeId === candidato.redeId &&
        item.prestadorId === candidato.prestadorId &&
        item.endereco === candidato.endereco
    );
    if (existeCombinacaoExata) {
      return "Já existe vínculo com a mesma composição de rede, prestador e endereço.";
    }

    return null;
  };

  const aplicarBusca = () => {
    if (modoFiltroVinculo === "selecionar" && !vinculoFiltroSelecionado) {
      toast.error("Selecione um vínculo para continuar.");
      return;
    }
    if (modoFiltroRede === "selecionar" && !redeFiltroSelecionada) {
      toast.error("Selecione uma rede para continuar.");
      return;
    }
    if (modoFiltroPrestador === "selecionar" && !prestadorFiltroSelecionado) {
      toast.error("Selecione um prestador para continuar.");
      return;
    }
    if (modoFiltroObservacao === "selecionar" && !observacaoFiltroSelecionada) {
      toast.error("Selecione uma observação para continuar.");
      return;
    }
    if (modoFiltroVigencia === "periodo") {
      if (!filtroVigenciaDataInicio.trim() && !filtroVigenciaDataFim.trim()) {
        toast.error("Informe ao menos uma data de vigência para filtrar.");
        return;
      }
      if (filtroVigenciaDataInicio.trim() && filtroVigenciaDataFim.trim()) {
        const dIni = new Date(`${filtroVigenciaDataInicio.trim()}T12:00:00`);
        const dFim = new Date(`${filtroVigenciaDataFim.trim()}T12:00:00`);
        if (Number.isNaN(dIni.getTime()) || Number.isNaN(dFim.getTime())) {
          toast.error("Data de vigência inválida.");
          return;
        }
        if (dFim < dIni) {
          toast.error("A data fim de vigência deve ser igual ou posterior à data início.");
          return;
        }
      }
    }
    setPaginaAtual(1);
    setBuscaAplicada(true);
    setIsModalBuscaAvancadaOpen(false);
  };

  const excluirVinculo = (vinculo: VinculoObservacao) => {
    if (!confirm(`Deseja realmente excluir o vínculo ${vinculo.id}?`)) return;
    setVinculos((prev) => prev.filter((item) => item.id !== vinculo.id));
    registrarHistorico(
      vinculo.prestadorNomeExibicao,
      vinculo.observacaoDescricao || "(sem observação Guia Médico)",
      vinculo.redeNome,
      "Exclusão de Vínculo"
    );
    toast.success("Vínculo excluído com sucesso.");
    setModalGuiaMedicoVinculo((m) => (m?.id === vinculo.id ? null : m));
    setModalEditVinculo((m) => (m?.id === vinculo.id ? null : m));
  };

  const abrirEditarVinculo = (vinculo: VinculoObservacao) => {
    setModalEditVinculo(vinculo);
    const prestIni = dataInicioPrestadorExibicao(vinculo);
    const prestFim = dataFimPrestadorExibicao(vinculo);
    setEditVinculoDataInicio(toInputDateIso(prestIni));
    setEditVinculoDataFim(toInputDateIso(prestFim));
    const mockDesc =
      vinculo.prestadorId && OBSERVACAO_TEXTO_POR_PRESTADOR_ID[vinculo.prestadorId]
        ? OBSERVACAO_TEXTO_POR_PRESTADOR_ID[vinculo.prestadorId].descricao
        : "";
    setEditVinculoDescPrestador(vinculo.observacaoPrestadorDescricao ?? mockDesc);
    setEditVinculoTituloPrestador(vinculo.tituloGuiaMedico ?? "");
    if (vinculo.semObservacaoGuiaMedico || !vinculo.observacaoId) {
      setEditVinculoLinhasGm([]);
    } else {
      const gmIni = dataInicioGuiaMedicoExibicao(vinculo);
      const gmFim = dataFimGuiaMedicoExibicao(vinculo);
      setEditVinculoLinhasGm([
        {
          id: vinculo.id,
          observacaoId: vinculo.observacaoId,
          observacaoTitulo: vinculo.observacaoTitulo,
          observacaoDescricao: vinculo.observacaoDescricao,
          redeId: vinculo.redeId,
          redeNome: vinculo.redeNome,
          endereco: vinculo.endereco,
          dataInicio: toInputDateIso(gmIni),
          dataFim: toInputDateIso(gmFim),
        },
      ]);
    }
  };

  const fecharEditarVinculo = () => {
    fecharModalAddObsGuia();
    setModalEditVinculo(null);
    setEditVinculoLinhasGm([]);
  };

  const salvarEdicaoVinculo = () => {
    if (!modalEditVinculo) return;
    if (!editVinculoDataInicio.trim()) {
      toast.error("Informe data de início da vigência da observação do prestador.");
      return;
    }
    const dIni = new Date(`${editVinculoDataInicio}T12:00:00`);
    if (Number.isNaN(dIni.getTime())) {
      toast.error("Data de início inválida.");
      return;
    }
    const dFim = parseDataVigenciaFimInput(editVinculoDataFim);
    if (editVinculoDataFim.trim() && dFim === null) {
      toast.error("Data fim inválida.");
      return;
    }
    if (dFim && dFim < dIni) {
      toast.error("A data fim deve ser igual ou posterior à data início.");
      return;
    }
    if (editVinculoLinhasGm.length === 0) {
      const atualizado: VinculoObservacao = {
        ...modalEditVinculo,
        dataInicio: dIni,
        dataFim: dFim,
        tituloGuiaMedico: editVinculoTituloPrestador.trim() || undefined,
        semObservacaoGuiaMedico: true,
        observacaoId: "",
        observacaoTitulo: "",
        observacaoDescricao: "",
        observacaoPrestadorDescricao: editVinculoDescPrestador.trim() || undefined,
        dataInicioObservacaoPrestador: dIni,
        dataFimObservacaoPrestador: dFim,
        dataInicioObservacaoGuiaMedico: undefined,
        dataFimObservacaoGuiaMedico: undefined,
      };

      setVinculos((prev) => prev.map((v) => (v.id === modalEditVinculo.id ? atualizado : v)));
      registrarHistorico(
        atualizado.prestadorNomeExibicao,
        "(sem observação Guia Médico)",
        atualizado.redeNome,
        "Alteração de Vínculo"
      );
      fecharEditarVinculo();
      toast.success("Vínculo atualizado.");
      return;
    }

    const linha = editVinculoLinhasGm[0];
    if (!OBSERVACOES_MOCK.some((o) => o.id === linha.observacaoId)) {
      toast.error("Observação do Guia Médico inválida.");
      return;
    }
    if (!linha.observacaoTitulo.trim() || !linha.observacaoDescricao.trim()) {
      toast.error("Título e texto da observação do Guia Médico são obrigatórios.");
      return;
    }

    if (!linha.dataInicio?.trim()) {
      toast.error("Informe data de início da observação do Guia Médico.");
      return;
    }
    const dGmIni = new Date(`${linha.dataInicio}T12:00:00`);
    if (Number.isNaN(dGmIni.getTime())) {
      toast.error("Data de início (Guia Médico) inválida.");
      return;
    }
    const dGmFim = parseDataVigenciaFimInput(linha.dataFim ?? "");
    if (linha.dataFim?.trim() && dGmFim === null) {
      toast.error("Data fim (Guia Médico) inválida.");
      return;
    }
    if (dGmFim && dGmFim < dGmIni) {
      toast.error("Na vigência do Guia Médico, a data fim deve ser igual ou posterior à data início.");
      return;
    }

    const atualizado: VinculoObservacao = {
      ...modalEditVinculo,
      dataInicio: dIni,
      dataFim: dFim,
      tituloGuiaMedico: editVinculoTituloPrestador.trim() || undefined,
      semObservacaoGuiaMedico: false,
      observacaoId: linha.observacaoId,
      observacaoTitulo: linha.observacaoTitulo.trim(),
      observacaoDescricao: linha.observacaoDescricao.trim(),
      redeId: linha.redeId,
      redeNome: linha.redeNome,
      endereco: linha.endereco,
      observacaoPrestadorDescricao: editVinculoDescPrestador.trim() || undefined,
      dataInicioObservacaoGuiaMedico: dGmIni,
      dataFimObservacaoGuiaMedico: dGmFim,
      dataInicioObservacaoPrestador: dIni,
      dataFimObservacaoPrestador: dFim,
    };

    setVinculos((prev) => prev.map((v) => (v.id === modalEditVinculo.id ? atualizado : v)));
    registrarHistorico(
      atualizado.prestadorNomeExibicao,
      atualizado.observacaoDescricao,
      atualizado.redeNome,
      "Alteração de Vínculo"
    );
    fecharEditarVinculo();
    toast.success("Vínculo atualizado.");
  };

  const exportarVinculosLista = (lista: VinculoObservacao[], nomeArquivo: string) => {
    if (lista.length === 0) {
      toast.error("Não há dados para exportar.");
      return;
    }

    const cabecalho =
      "Código,Título,Código observação,Código rede,Código prestador,Cód. endereço prestador,Data Início,Data Fim,Observação Prestador(A400),Data Início,Data Fim\n";
    const linhas = lista
      .map((vinculo) => {
        const codRede = codigoRedeDoVinculo(vinculo);
        const codPrestador =
          vinculo.prestadorCodigoExibicao === "Todos" ? "Todos" : vinculo.prestadorCodigoExibicao;
        const titulo = (vinculo.tituloGuiaMedico?.trim() || vinculo.observacaoTitulo || "-").replace(/"/g, '""');
        const codObs = codigoObservacaoDoVinculo(vinculo);
        const codEnd = codEnderecoPrestadorDoVinculo(vinculo);
        const gmIni = formatarDataPtBr(dataInicioGuiaMedicoExibicao(vinculo));
        const gmFim = formatarDataPtBr(dataFimGuiaMedicoExibicao(vinculo));
        const obsPrest = textoObservacaoPrestadorDoVinculo(vinculo).replace(/"/g, '""');
        const prIni = formatarDataPtBr(dataInicioPrestadorExibicao(vinculo));
        const prFim = formatarDataPtBr(dataFimPrestadorExibicao(vinculo));

        return `${codigoSequencialDoVinculo(vinculo, vinculos)},"${titulo.replace(/"/g, '""')}",${codObs},${codRede},${codPrestador},${codEnd},${gmIni},${gmFim},"${obsPrest}",${prIni},${prFim}`;
      })
      .join("\n");

    const csvContent = cabecalho + linhas;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", nomeArquivo);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("CSV exportado com sucesso!");
  };

  const exportarUltimos100Csv = () =>
    exportarVinculosLista(
      ultimos100Exibicao,
      `ultimos_100_vinculos_${new Date().toISOString().split("T")[0]}.csv`
    );

  const handleImportarCSV = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const linhas = text.split("\n").filter(linha => linha.trim());
      
      // Ignora o cabeçalho
      const dadosLinhas = linhas.slice(1);
      let importados = 0;
      let erros = 0;
      let proximaLista = [...vinculos];

      dadosLinhas.forEach((linha) => {
        const colunas = linha.split(",").map(col => col.trim());
        if (colunas.length < 3) return;

        const [codRede, codPrestador, codObservacao] = colunas;

        // Busca rede
        const rede = REDES_MOCK.find(r => r.codigo === codRede);
        // Busca prestador
        const prestador = codPrestador === "-" || codPrestador === "" ? null : PRESTADORES_MOCK.find(p => p.codigo === codPrestador);
        // Busca observação
        const observacao = OBSERVACOES_MOCK.find(
          (o) => o.codigo === codObservacao || o.id === codObservacao
        );

        if (!observacao) {
          erros++;
          return;
        }

        const novoVinculo: VinculoObservacao = {
          id: `${Date.now()}-${importados}`,
          redeId: rede?.id || null,
          redeNome: rede?.nome || "Todas as Redes",
          prestadorId: prestador?.id || null,
          prestadorCodigoExibicao: prestador?.codigo || "Todos",
          prestadorNomeExibicao: prestador?.nome || "Todos",
          observacaoId: observacao.id,
          observacaoTitulo: observacao.titulo,
          observacaoDescricao: observacao.descricao,
          dataInicio: observacao.dataInicio,
          dataFim: observacao.dataFim,
          dataInicioObservacaoGuiaMedico: observacao.dataInicio,
          dataFimObservacaoGuiaMedico: observacao.dataFim,
          endereco: "Todos",
          ativo: true,
        };

        const mensagemBloqueioImport = validarBloqueioNovoVinculo(novoVinculo, proximaLista);
        if (!mensagemBloqueioImport) {
          proximaLista = [...proximaLista, novoVinculo];
          setVinculos((prev) => [...prev, novoVinculo]);
          registrarHistorico(
            novoVinculo.prestadorNomeExibicao,
            novoVinculo.observacaoDescricao,
            novoVinculo.redeNome,
            "Importação em Lote"
          );
          importados++;
        } else {
          erros++;
        }
      });

      if (importados > 0) {
        toast.success(`${importados} vínculo(s) importado(s) com sucesso!`);
      }
      if (erros > 0) {
        toast.warning(`${erros} linha(s) com erro ignorada(s).`);
      }
    };

    reader.readAsText(file);
    event.target.value = ""; // Limpa o input
  };

  return (
    <div className="p-6">
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="font-semibold text-black">Vinculação de Observações de Prestador x Rede x Endereço</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">Vinculação de Observações de Prestador x Rede x Endereço</h1>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("historico")}
            className="h-9 text-sm border-gray-400"
          >
            <History className="w-4 h-4 mr-2" />
            Histórico
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-3 items-center">
        <Input
          value={filtroId}
          onChange={(e) => setFiltroId(e.target.value)}
          className="h-9 text-sm flex-1 min-w-[140px] max-w-md"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsModalBuscaAvancadaOpen(true)}
          className="h-9 w-9 shrink-0 p-0 border-gray-400"
          title="Busca avançada"
        >
          <Search className="w-4 h-4" />
        </Button>
        <Button
          type="button"
          onClick={abrirModalNovoVinculo}
          className="bg-[#006400] hover:bg-[#005000] text-white h-9 px-4 text-sm shrink-0"
        >
          <Plus className="w-4 h-4 mr-1" />
          Novo Vínculo
        </Button>
      </div>

      {!buscaAplicada && (
      <div className="bg-white border border-gray-300 overflow-x-auto mb-8">
        <table className="w-full text-sm min-w-[1680px]">
          <thead>
            <tr className="bg-[#008B8B] text-white">
              <th className="px-3 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">Código</th>
              <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Prestador</th>
              <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Rede</th>
              <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Endereço</th>
              <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Título</th>
              <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Observação Guia Médico</th>
              <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Início</th>
              <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Fim</th>
              <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Observação Prestador(A400)</th>
              <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Início</th>
              <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Fim</th>
              <th className="px-3 py-2 text-center font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody>
            {ultimos100Vinculos.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-8 text-center text-gray-500">
                  Nenhum vínculo cadastrado ainda.
                </td>
              </tr>
            ) : ultimos100Exibicao.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-8 text-center text-gray-500">
                  Nenhum vínculo encontrado com o ID informado.
                </td>
              </tr>
            ) : (
              ultimos100Exibicao.map((vinculo, index) => (
                <tr
                  key={vinculo.id}
                  className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} border-b border-gray-200`}
                >
                  <td className="px-3 py-2 border-r border-gray-200 tabular-nums whitespace-nowrap">
                    {codigoSequencialDoVinculo(vinculo, vinculos)}
                  </td>
                  <td className="px-3 py-2 border-r border-gray-200 max-w-[220px] truncate" title={textoPrestadorNaGrade(vinculo)}>
                    {textoPrestadorNaGrade(vinculo)}
                  </td>
                  <td className="px-3 py-2 border-r border-gray-200 max-w-[140px] truncate" title={vinculo.redeNome}>
                    {vinculo.redeNome}
                  </td>
                  <td className="px-3 py-2 border-r border-gray-200 max-w-[160px] truncate" title={vinculo.endereco}>
                    {vinculo.endereco}
                  </td>
                  <td className="px-3 py-2 border-r border-gray-200 max-w-[140px] truncate" title={tituloContextoPrestadorNaGrade(vinculo)}>
                    {tituloContextoPrestadorNaGrade(vinculo)}
                  </td>
                  <td className="px-3 py-2 border-r border-gray-200 max-w-[200px] truncate" title={observacaoGuiaMedicoNaGrade(vinculo)}>
                    {observacaoGuiaMedicoNaGrade(vinculo)}
                  </td>
                  <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                    {formatarDataPtBr(dataInicioGuiaMedicoExibicao(vinculo))}
                  </td>
                  <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                    {formatarDataPtBr(dataFimGuiaMedicoExibicao(vinculo))}
                  </td>
                  <td className="px-3 py-2 border-r border-gray-200 max-w-[220px] truncate" title={textoObservacaoPrestadorDoVinculo(vinculo)}>
                    {textoObservacaoPrestadorDoVinculo(vinculo)}
                  </td>
                  <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                    {formatarDataPtBr(dataInicioPrestadorExibicao(vinculo))}
                  </td>
                  <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                    {formatarDataPtBr(dataFimPrestadorExibicao(vinculo))}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="inline-flex flex-wrap items-center justify-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => setModalGuiaMedicoVinculo(vinculo)}
                        className="text-gray-700 hover:text-[#008B8B] p-1.5 rounded"
                        title="Observações Guia Médico"
                      >
                        <BookOpen className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => abrirEditarVinculo(vinculo)}
                        className="text-gray-700 hover:text-[#008B8B] p-1.5 rounded"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => excluirVinculo(vinculo)}
                        className="text-red-600 hover:text-red-800 p-1.5 rounded"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      )}

      {/* Área de resultados - só exibe se há filtros aplicados */}
      {buscaAplicada && (
        <>
          <div className="bg-white border border-gray-300 overflow-x-auto mb-4">
            <table className="w-full text-sm min-w-[1680px]">
              <thead>
                <tr className="bg-[#008B8B] text-white">
                  <th className="px-3 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">Código</th>
                  <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Prestador</th>
                  <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Rede</th>
                  <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Endereço</th>
                  <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Título</th>
                  <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Observação Guia Médico</th>
                  <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Início</th>
                  <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Fim</th>
                  <th className="px-3 py-2 text-left font-semibold border-r border-gray-400">Observação Prestador(A400)</th>
                  <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Início</th>
                  <th className="px-3 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">Data Fim</th>
                  <th className="px-3 py-2 text-center font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {listaPaginada.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-gray-500">
                      Nenhum registro encontrado com os filtros atuais.
                    </td>
                  </tr>
                ) : (
                  listaPaginada.map((vinculo, index) => (
                    <tr key={vinculo.id} className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} border-b border-gray-200`}>
                      <td className="px-3 py-2 border-r border-gray-200 tabular-nums whitespace-nowrap">
                        {codigoSequencialDoVinculo(vinculo, vinculos)}
                      </td>
                      <td
                        className="px-3 py-2 border-r border-gray-200 max-w-[220px] truncate"
                        title={textoPrestadorNaGrade(vinculo)}
                      >
                        {textoPrestadorNaGrade(vinculo)}
                      </td>
                      <td className="px-3 py-2 border-r border-gray-200 max-w-[140px] truncate" title={vinculo.redeNome}>
                        {vinculo.redeNome}
                      </td>
                      <td className="px-3 py-2 border-r border-gray-200 max-w-[160px] truncate" title={vinculo.endereco}>
                        {vinculo.endereco}
                      </td>
                      <td
                        className="px-3 py-2 border-r border-gray-200 max-w-[140px] truncate"
                        title={tituloContextoPrestadorNaGrade(vinculo)}
                      >
                        {tituloContextoPrestadorNaGrade(vinculo)}
                      </td>
                      <td
                        className="px-3 py-2 border-r border-gray-200 max-w-[200px] truncate"
                        title={observacaoGuiaMedicoNaGrade(vinculo)}
                      >
                        {observacaoGuiaMedicoNaGrade(vinculo)}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                        {formatarDataPtBr(dataInicioGuiaMedicoExibicao(vinculo))}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                        {formatarDataPtBr(dataFimGuiaMedicoExibicao(vinculo))}
                      </td>
                      <td
                        className="px-3 py-2 border-r border-gray-200 max-w-[220px] truncate"
                        title={textoObservacaoPrestadorDoVinculo(vinculo)}
                      >
                        {textoObservacaoPrestadorDoVinculo(vinculo)}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                        {formatarDataPtBr(dataInicioPrestadorExibicao(vinculo))}
                      </td>
                      <td className="px-3 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                        {formatarDataPtBr(dataFimPrestadorExibicao(vinculo))}
                      </td>
                      <td className="px-3 py-2 text-center">
                        <div className="inline-flex flex-wrap items-center justify-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => setModalGuiaMedicoVinculo(vinculo)}
                            className="text-gray-700 hover:text-[#008B8B] p-1.5 rounded"
                            title="Observações Guia Médico"
                          >
                            <BookOpen className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => abrirEditarVinculo(vinculo)}
                            className="text-gray-700 hover:text-[#008B8B] p-1.5 rounded"
                            title="Editar"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => excluirVinculo(vinculo)}
                            className="text-red-600 hover:text-red-800 p-1.5 rounded"
                            title="Excluir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {listaExibida.length > 0 && (
            <div className="flex flex-col items-center gap-2 mb-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 px-3 text-sm"
                  onClick={() => setPaginaAtual(1)}
                  disabled={paginaSegura === 1}
                  title="Primeira página"
                >
                  {"<<"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 px-3 text-sm"
                  onClick={() => setPaginaAtual((prev) => Math.max(1, prev - 1))}
                  disabled={paginaSegura === 1}
                >
                  Anterior
                </Button>
                <span className="text-sm text-gray-600">
                  Página {paginaSegura} de {totalPaginas}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 px-3 text-sm"
                  onClick={() => setPaginaAtual((prev) => Math.min(totalPaginas, prev + 1))}
                  disabled={paginaSegura === totalPaginas}
                >
                  Próxima
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-8 px-3 text-sm"
                  onClick={() => setPaginaAtual(totalPaginas)}
                  disabled={paginaSegura === totalPaginas}
                  title="Última página"
                >
                  {">>"}
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Exibindo {inicioPagina + 1} a {Math.min(fimPagina, listaExibida.length)} de {listaExibida.length} registro(s).
              </p>
            </div>
          )}

          <p className="text-xs text-gray-500">
            Total após refinamento: {listaExibida.length} registro(s).
          </p>
        </>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10">
              <h2 className="font-semibold">Novo Vínculo</h2>
              <button type="button" onClick={fecharModalNovoVinculo} className="text-white hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1" htmlFor="modal-novo-prestador">
                  Prestador: <span className="text-red-600">*</span>
                </label>
                <select
                  id="modal-novo-prestador"
                  value={modalNovoPrestadorId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setModalNovoPrestadorId(id);
                    setLinhasRascunhoGuia([]);
                    setModalNovoDataInicio("");
                    setModalNovoDataFim("");
                    const sug = id ? OBSERVACAO_TEXTO_POR_PRESTADOR_ID[id]?.descricao ?? "" : "";
                    setModalNovoDescPrestador(sug);
                  }}
                  className="w-full h-9 text-sm border border-gray-300 rounded px-2 bg-white"
                >
                  <option value="">Selecione o prestador...</option>
                  {PRESTADORES_MOCK.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} - {p.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium block mb-1" htmlFor="modal-novo-titulo-guia">
                  Título da Observação: <span className="text-red-600">*</span>
                </label>
                <Input
                  id="modal-novo-titulo-guia"
                  value={modalNovoTituloGuia}
                  onChange={(e) => setModalNovoTituloGuia(e.target.value)}
                  placeholder="Título exibido na grade TopSaude..."
                  className="h-9 text-sm"
                  disabled={!modalNovoPrestadorId}
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-1" htmlFor="modal-novo-criticidade">
                  Criticidade: <span className="text-red-600">*</span>
                </label>
                <select
                  id="modal-novo-criticidade"
                  value={modalNovoCriticidade}
                  onChange={(e) => setModalNovoCriticidade(e.target.value as CriticidadeObservacao | "")}
                  className="w-full h-9 text-sm border border-gray-300 rounded px-2 bg-white"
                  disabled={!modalNovoPrestadorId}
                >
                  <option value="">Selecione a criticidade...</option>
                  <option value="baixa">Baixa</option>
                  <option value="media">Média</option>
                  <option value="alta">Alta</option>
                </select>
              </div>

              {modalNovoPrestadorId && (
                <div>
                  <label className="text-sm font-medium block mb-1" htmlFor="modal-novo-obs-prest">
                    Descrição da Observação do Prestador (A400)
                  </label>
                  <Textarea
                    id="modal-novo-obs-prest"
                    value={modalNovoDescPrestador}
                    onChange={(e) => setModalNovoDescPrestador(e.target.value)}
                    className="text-sm min-h-[120px] border-gray-300 resize-y"
                    placeholder="Texto exibido no contexto prestador (pode editar o texto sugerido do cadastro)"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1" htmlFor="modal-novo-dt-ini">
                    Data início vigência — observação prestador <span className="text-red-600">*</span>
                  </label>
                  <Input
                    id="modal-novo-dt-ini"
                    type="date"
                    value={modalNovoDataInicio}
                    onChange={(e) => setModalNovoDataInicio(e.target.value)}
                    className="h-9 text-sm"
                    disabled={!modalNovoPrestadorId}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1" htmlFor="modal-novo-dt-fim">
                    Data fim vigência — observação prestador{" "}
                    <span className="text-gray-500 font-normal">(opcional)</span>
                  </label>
                  <Input
                    id="modal-novo-dt-fim"
                    type="date"
                    value={modalNovoDataFim}
                    onChange={(e) => setModalNovoDataFim(e.target.value)}
                    className="h-9 text-sm"
                    disabled={!modalNovoPrestadorId}
                  />
                </div>
              </div>
              {linhasRascunhoGuia.length > 0 && (
                <p className="text-xs text-gray-600">
                  As datas da observação do Guia Médico ficam na grade abaixo (por linha). As datas acima referem-se
                  apenas à observação do prestador.
                </p>
              )}

              <div className="pt-2 border-t border-gray-200">
                <Button
                  type="button"
                  onClick={abrirModalAdicionarObsGuia}
                  className="bg-[#008B8B] hover:bg-[#007070] text-white h-9 px-4 text-sm"
                  disabled={!modalNovoPrestadorId}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Adicionar Observação Guia Médico
                </Button>
              </div>

              <div>
                <div className="border border-gray-300 max-h-56 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 sticky top-0">
                      <tr>
                        <th className="px-3 py-2 text-left border-b border-gray-300">Observação</th>
                        <th className="px-3 py-2 text-left border-b border-gray-300">Rede</th>
                        <th className="px-3 py-2 text-left border-b border-gray-300">Endereço do Prestador</th>
                        <th className="px-3 py-2 text-center border-b border-gray-300">Data Início</th>
                        <th className="px-3 py-2 text-center border-b border-gray-300">Data Fim</th>
                        <th className="px-3 py-2 text-center border-b border-gray-300 whitespace-nowrap">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {linhasRascunhoGuia.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-3 py-6 text-center text-gray-500">
                            Nenhuma linha adicionada. Use o botão acima para incluir observações do Guia Médico.
                          </td>
                        </tr>
                      ) : (
                        linhasRascunhoGuia.map((linha, idx) => (
                          <tr key={linha.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="px-3 py-2 border-b border-gray-200 font-medium">{linha.observacaoTitulo}</td>
                            <td className="px-3 py-2 border-b border-gray-200">{linha.redeNome}</td>
                            <td
                              className="px-3 py-2 border-b border-gray-200 max-w-[200px] truncate"
                              title={linha.endereco}
                            >
                              {linha.endereco}
                            </td>
                            <td className="px-3 py-2 text-center border-b border-gray-200 text-xs whitespace-nowrap">
                              {linha.dataInicio
                                ? new Intl.DateTimeFormat("pt-BR").format(
                                    new Date(`${linha.dataInicio}T12:00:00`)
                                  )
                                : "—"}
                            </td>
                            <td className="px-3 py-2 text-center border-b border-gray-200 text-xs whitespace-nowrap">
                              {linha.dataFim
                                ? new Intl.DateTimeFormat("pt-BR").format(new Date(`${linha.dataFim}T12:00:00`))
                                : "—"}
                            </td>
                            <td className="px-3 py-2 text-center border-b border-gray-200">
                              <div className="inline-flex items-center justify-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => abrirModalEditarLinhaRascunho(linha)}
                                  className="text-gray-700 hover:text-[#008B8B] p-1"
                                  title="Editar"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removerLinhaRascunho(linha.id)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Excluir"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300 sticky bottom-0">
              <Button
                type="button"
                onClick={fecharModalNovoVinculo}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={confirmarSalvarVinculosGuiaMedico}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Salvar vínculos
              </Button>
            </div>
          </div>
        </div>
      )}

      {isModalAddObsGuiaOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[80]">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between">
              <h2 className="font-semibold">Observação Guia Médico</h2>
              <button
                type="button"
                onClick={fecharModalAddObsGuia}
                className="text-white hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1" htmlFor="guia-modal2-obs">
                  Observação: <span className="text-red-600">*</span>
                </label>
                <select
                  id="guia-modal2-obs"
                  value={guiaModal2ObsId}
                  onChange={(e) => setGuiaModal2ObsId(e.target.value)}
                  className="w-full h-9 text-sm border border-gray-300 rounded px-2 bg-white"
                >
                  <option value="">Selecione...</option>
                  {observacoesAtivas.map((obs) => (
                    <option key={obs.id} value={obs.id}>
                      {obs.codigo} — {obs.titulo}
                    </option>
                  ))}
                </select>
                {observacaoGuiaModal2 && (
                  <p className="text-sm text-gray-700 mt-2">
                    <span className="font-semibold">Título:</span> {observacaoGuiaModal2.titulo}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium block mb-1" htmlFor="guia-modal2-rede">
                  Rede
                </label>
                <select
                  id="guia-modal2-rede"
                  value={guiaModal2RedeId}
                  onChange={(e) => setGuiaModal2RedeId(e.target.value)}
                  className="w-full h-9 text-sm border border-gray-300 rounded px-2 bg-white"
                >
                  <option value="">Todas as redes</option>
                  {REDES_MOCK.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.codigo} — {r.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium block mb-1" htmlFor="guia-modal2-end">
                  Endereço do prestador
                </label>
                <select
                  id="guia-modal2-end"
                  value={guiaModal2Endereco}
                  onChange={(e) => setGuiaModal2Endereco(e.target.value)}
                  className="w-full h-9 text-sm border border-gray-300 rounded px-2 bg-white"
                  disabled={!prestadorParaModalGuia}
                >
                  <option value="Todos">Todos os endereços</option>
                  {prestadorParaModalGuia?.enderecos.map((end) => (
                    <option key={end} value={end}>
                      {end}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1" htmlFor="guia-modal2-dt-ini">
                    Data início de vigência: <span className="text-red-600">*</span>
                  </label>
                  <Input
                    id="guia-modal2-dt-ini"
                    type="date"
                    value={guiaModal2DataInicio}
                    onChange={(e) => setGuiaModal2DataInicio(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1" htmlFor="guia-modal2-dt-fim">
                    Data fim de vigência: <span className="text-gray-500 font-normal">(opcional)</span>
                  </label>
                  <Input
                    id="guia-modal2-dt-fim"
                    type="date"
                    value={guiaModal2DataFim}
                    onChange={(e) => setGuiaModal2DataFim(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
            </div>
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300">
              <Button
                type="button"
                onClick={fecharModalAddObsGuia}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={confirmarGuiaModal2}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                {guiaModal2Contexto === "rascunho-nova" ? "Adicionar à grade" : "Salvar"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {popupRedeAberto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[70]">
          <div className="bg-white w-full max-w-2xl border border-gray-400 shadow-lg">
            <div className="bg-[#008B8B] text-white px-4 py-2 flex items-center justify-between">
              <span className="font-semibold">Pesquisar Rede</span>
              <button onClick={() => setPopupRedeAberto(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <Input
                value={buscaPopupRede}
                onChange={(e) => setBuscaPopupRede(e.target.value)}
                placeholder="Pesquisar por ID ou nome da rede..."
                className="h-8 text-sm mb-3"
              />
              <div className="border border-gray-300 max-h-64 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-3 py-2 text-left border-r border-gray-300">Código</th>
                      <th className="px-3 py-2 text-left">Nome</th>
                    </tr>
                  </thead>
                  <tbody>
                    {redesFiltradasPopup.map((rede, index) => (
                      <tr key={rede.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="px-3 py-2 border-r border-gray-200">
                          <button onClick={() => selecionarRedePopup(rede)} className="text-blue-700 underline hover:no-underline">
                            {rede.codigo}
                          </button>
                        </td>
                        <td className="px-3 py-2">{rede.nome}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {popupPrestadorAberto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[70]">
          <div className="bg-white w-full max-w-3xl border border-gray-400 shadow-lg">
            <div className="bg-[#008B8B] text-white px-4 py-2 flex items-center justify-between">
              <span className="font-semibold">Pesquisar Prestador</span>
              <button onClick={() => setPopupPrestadorAberto(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <Input
                value={buscaPopupPrestador}
                onChange={(e) => setBuscaPopupPrestador(e.target.value)}
                placeholder="Pesquisar por código ou nome do prestador..."
                className="h-8 text-sm mb-3"
              />
              <div className="border border-gray-300 max-h-72 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-3 py-2 text-left border-r border-gray-300">Código</th>
                      <th className="px-3 py-2 text-left">Nome</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prestadoresFiltradosPopup.map((prestador, index) => (
                      <tr key={prestador.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="px-3 py-2 border-r border-gray-200">
                          <button
                            onClick={() => selecionarPrestadorPopup(prestador)}
                            className="text-blue-700 underline hover:no-underline"
                          >
                            {prestador.codigo}
                          </button>
                        </td>
                        <td className="px-3 py-2">{prestador.nome}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {popupVinculoAberto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[70]">
          <div className="bg-white w-full max-w-xl border border-gray-400 shadow-lg">
            <div className="bg-[#008B8B] text-white px-4 py-2 flex items-center justify-between">
              <span className="font-semibold">Pesquisar Vínculo</span>
              <button onClick={() => setPopupVinculoAberto(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4">
              <Input
                value={buscaPopupVinculo}
                onChange={(e) => setBuscaPopupVinculo(e.target.value)}
                placeholder="Pesquisar por ID do vínculo..."
                className="h-8 text-sm mb-3"
              />
              <div className="border border-gray-300 max-h-72 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-3 py-2 text-left">ID do vínculo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vinculosFiltradosPopup.map((id, index) => (
                      <tr key={id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                        <td className="px-3 py-2">
                          <button
                            onClick={() => selecionarVinculoPopup(id)}
                            className="text-blue-700 underline hover:no-underline"
                          >
                            {id}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {vinculosFiltradosPopup.length === 0 && (
                      <tr>
                        <td className="px-3 py-3 text-gray-500">Nenhum vínculo encontrado.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalImportOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between sticky top-0">
              <h2 className="font-semibold">Importar Vínculos em Lote (CSV)</h2>
              <button onClick={() => setIsModalImportOpen(false)} className="text-white hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-blue-50 border border-blue-300 rounded p-4">
                <h3 className="text-sm font-semibold text-blue-900 mb-2">Orientações para importação</h3>
                <p className="text-sm text-blue-800 mb-3">
                  Para importar vínculos em lote, você deve formatar seu arquivo CSV no seguinte formato:
                </p>
                
                <div className="bg-white border border-gray-300 rounded p-3 mb-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Cabeçalho obrigatório (primeira linha):</p>
                  <code className="block bg-gray-100 p-2 rounded text-xs font-mono text-gray-900">
                    codigo rede,codigo_prestador,codigo observação
                  </code>
                </div>

                <div className="bg-white border border-gray-300 rounded p-3 mb-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Exemplo de dados:</p>
                  <code className="block bg-gray-100 p-2 rounded text-xs font-mono text-gray-900 whitespace-pre">
{`codigo rede,codigo_prestador,codigo observação
123,-,OBS-001
124,9750233,OBS-002
123,-,OBS-003`}
                  </code>
                </div>

                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Use <strong>vírgula (,)</strong> como separador de colunas</li>
                  <li>Para vincular a <strong>todos os prestadores</strong>, use <strong>"-"</strong> no campo codigo_prestador</li>
                  <li>Campo <strong>codigo observação</strong>: use o código (ex.: OBS-001) ou o id interno (1, 2, 3)</li>
                  <li>O título e as datas de vigência serão obtidos automaticamente da observação vinculada</li>
                  <li>Linhas com códigos inválidos serão ignoradas</li>
                  <li>Vínculos duplicados não serão importados</li>
                </ul>
              </div>

              <div className="border-t border-gray-300 pt-4">
                <label htmlFor="file-import" className="block text-sm font-semibold text-gray-700 mb-2">
                  Selecione o arquivo CSV para importação:
                </label>
                <input
                  id="file-import"
                  type="file"
                  accept=".csv"
                  onChange={handleImportarCSV}
                  className="block w-full text-sm text-gray-900 border border-gray-300 rounded cursor-pointer bg-gray-50 focus:outline-none p-2"
                />
              </div>
            </div>

            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300 sticky bottom-0">
              <Button onClick={() => setIsModalImportOpen(false)} className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm">
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}

      {modalGuiaMedicoVinculo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[72] p-4">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <h2 className="font-semibold">Observações do Guia Médico</h2>
              <button
                type="button"
                onClick={() => setModalGuiaMedicoVinculo(null)}
                className="text-white hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex-1">
              {vinculoSemObservacaoGm(modalGuiaMedicoVinculo) ? (
                <p className="text-sm text-gray-700 text-center py-10 px-4">
                  Esse vínculo não possui observações do Guia Médico.
                </p>
              ) : (
              <div className="border border-gray-300 max-h-56 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left border-b border-gray-300">Observação</th>
                      <th className="px-3 py-2 text-left border-b border-gray-300">Rede</th>
                      <th className="px-3 py-2 text-left border-b border-gray-300">Endereço do Prestador</th>
                      <th className="px-3 py-2 text-center border-b border-gray-300">Data Início</th>
                      <th className="px-3 py-2 text-center border-b border-gray-300">Data Fim</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-white">
                      <td className="px-3 py-2 border-b border-gray-200 font-medium">
                        {modalGuiaMedicoVinculo.observacaoTitulo}
                      </td>
                      <td className="px-3 py-2 border-b border-gray-200">{modalGuiaMedicoVinculo.redeNome}</td>
                      <td
                        className="px-3 py-2 border-b border-gray-200 max-w-[200px] truncate"
                        title={modalGuiaMedicoVinculo.endereco}
                      >
                        {modalGuiaMedicoVinculo.endereco}
                      </td>
                      <td className="px-3 py-2 text-center border-b border-gray-200 text-xs whitespace-nowrap">
                        {formatarDataPtBr(dataInicioGuiaMedicoExibicao(modalGuiaMedicoVinculo))}
                      </td>
                      <td className="px-3 py-2 text-center border-b border-gray-200 text-xs whitespace-nowrap">
                        {formatarDataPtBr(dataFimGuiaMedicoExibicao(modalGuiaMedicoVinculo))}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              )}
            </div>
            <div className="bg-gray-100 px-6 py-3 flex justify-end border-t border-gray-300 shrink-0">
              <Button
                type="button"
                onClick={() => setModalGuiaMedicoVinculo(null)}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}

      {modalEditVinculo && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[72] p-4">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-6xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <h2 className="font-semibold">Editar vínculo</h2>
              <button
                type="button"
                onClick={fecharEditarVinculo}
                className="text-white hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto flex-1 text-sm">
              <p className="text-xs text-gray-500 font-mono">Código: {modalEditVinculo.id}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-medium block mb-1" htmlFor="edit-v-dt-ini">
                    Data início vigência — observação prestador <span className="text-red-600">*</span>
                  </label>
                  <Input
                    id="edit-v-dt-ini"
                    type="date"
                    value={editVinculoDataInicio}
                    onChange={(e) => setEditVinculoDataInicio(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
                <div>
                  <label className="font-medium block mb-1" htmlFor="edit-v-dt-fim">
                    Data fim vigência — observação prestador{" "}
                    <span className="text-gray-500 font-normal text-sm">(opcional)</span>
                  </label>
                  <Input
                    id="edit-v-dt-fim"
                    type="date"
                    value={editVinculoDataFim}
                    onChange={(e) => setEditVinculoDataFim(e.target.value)}
                    className="h-9 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="font-medium block mb-1" htmlFor="edit-v-desc-prest">
                  Descrição da Observação do Prestador (A400)
                </label>
                <Textarea
                  id="edit-v-desc-prest"
                  value={editVinculoDescPrestador}
                  onChange={(e) => setEditVinculoDescPrestador(e.target.value)}
                  className="text-sm min-h-[100px] border-gray-300 resize-y"
                  placeholder="Texto exibido no contexto prestador"
                />
              </div>
              <div>
                <label className="font-medium block mb-1" htmlFor="edit-v-titulo-prest">
                  Título da observação do prestador
                </label>
                <Input
                  id="edit-v-titulo-prest"
                  value={editVinculoTituloPrestador}
                  onChange={(e) => setEditVinculoTituloPrestador(e.target.value)}
                  className="h-9 text-sm"
                  placeholder="Título exibido no contexto prestador"
                />
              </div>

              <div className="pt-2 border-t border-gray-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-gray-800">Observações do Guia Médico</p>
                  <Button
                    type="button"
                    onClick={abrirModalAdicionarObsGuiaEditVinculo}
                    className="bg-[#008B8B] hover:bg-[#007070] text-white h-9 px-3 text-sm shrink-0"
                    disabled={editVinculoLinhasGm.length >= 1}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Adicionar Observação Guia Médico
                  </Button>
                </div>
                <div className="border border-gray-300 max-h-56 overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-100 sticky top-0">
                      <tr>
                        <th className="px-3 py-2 text-left border-b border-gray-300">Observação</th>
                        <th className="px-3 py-2 text-left border-b border-gray-300">Rede</th>
                        <th className="px-3 py-2 text-left border-b border-gray-300">Endereço</th>
                        <th className="px-3 py-2 text-center border-b border-gray-300">Data início</th>
                        <th className="px-3 py-2 text-center border-b border-gray-300">Data fim</th>
                        <th className="px-3 py-2 text-center border-b border-gray-300 whitespace-nowrap">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {editVinculoLinhasGm.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-3 py-6 text-center text-gray-500">
                            Nenhuma observação do Guia Médico. Use o botão acima para incluir.
                          </td>
                        </tr>
                      ) : (
                        editVinculoLinhasGm.map((linha, idx) => (
                          <tr key={linha.id} className={idx % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                            <td className="px-3 py-2 border-b border-gray-200 font-medium max-w-[200px] truncate" title={linha.observacaoTitulo}>
                              {linha.observacaoTitulo}
                            </td>
                            <td className="px-3 py-2 border-b border-gray-200">{linha.redeNome}</td>
                            <td className="px-3 py-2 border-b border-gray-200 max-w-[180px] truncate" title={linha.endereco}>
                              {linha.endereco}
                            </td>
                            <td className="px-3 py-2 text-center border-b border-gray-200 text-xs whitespace-nowrap">
                              {linha.dataInicio
                                ? new Intl.DateTimeFormat("pt-BR").format(new Date(`${linha.dataInicio}T12:00:00`))
                                : "—"}
                            </td>
                            <td className="px-3 py-2 text-center border-b border-gray-200 text-xs whitespace-nowrap">
                              {linha.dataFim
                                ? new Intl.DateTimeFormat("pt-BR").format(new Date(`${linha.dataFim}T12:00:00`))
                                : "—"}
                            </td>
                            <td className="px-3 py-2 text-center border-b border-gray-200">
                              <div className="inline-flex items-center justify-center gap-0.5">
                                <button
                                  type="button"
                                  onClick={() => abrirModalEditarLinhaVinculoEdicao(linha)}
                                  className="text-gray-700 hover:text-[#008B8B] p-1"
                                  title="Editar"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removerLinhaEditVinculoGm(linha.id)}
                                  className="text-red-600 hover:text-red-800 p-1"
                                  title="Excluir"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300 shrink-0">
              <Button
                type="button"
                onClick={fecharEditarVinculo}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={salvarEdicaoVinculo}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}

      {isModalBuscaAvancadaOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between shrink-0">
              <h2 className="font-semibold">Busca avançada</h2>
              <button
                type="button"
                onClick={() => setIsModalBuscaAvancadaOpen(false)}
                className="text-white hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="bg-gray-50 border border-gray-300 p-4 space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold block mb-1" htmlFor="busca-modal-vinculo-modo">
                        Vínculo
                      </label>
                      <select
                        id="busca-modal-vinculo-modo"
                        value={modoFiltroVinculo}
                        onChange={(e) => {
                          const v = e.target.value as "" | "todos" | "selecionar";
                          setModoFiltroVinculo(v);
                          if (v !== "selecionar") setVinculoFiltroSelecionado("");
                        }}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
                      >
                        <option value=""> </option>
                        <option value="todos">Todos</option>
                        <option value="selecionar">Selecionar...</option>
                      </select>
                      {modoFiltroVinculo === "selecionar" && (
                        <div className="flex gap-2 mt-2">
                          <Input
                            value={vinculoFiltroSelecionado}
                            readOnly
                            placeholder="Nenhum vínculo selecionado"
                            className="h-8 text-sm flex-1 min-w-0"
                          />
                          <Button
                            type="button"
                            onClick={abrirPopupVinculo}
                            className="h-8 shrink-0 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                          >
                            <Search className="w-4 h-4 mr-1" />
                            Pesquisar
                          </Button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-semibold block mb-1" htmlFor="busca-modal-rede-modo">
                        Rede
                      </label>
                      <select
                        id="busca-modal-rede-modo"
                        value={modoFiltroRede}
                        onChange={(e) => {
                          const v = e.target.value as "" | "todos" | "selecionar";
                          setModoFiltroRede(v);
                          if (v !== "selecionar") setRedeFiltroSelecionada(null);
                        }}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
                      >
                        <option value=""> </option>
                        <option value="todos">Todos</option>
                        <option value="selecionar">Selecionar...</option>
                      </select>
                      {modoFiltroRede === "selecionar" && (
                        <div className="flex gap-2 mt-2">
                          <Input
                            value={
                              redeFiltroSelecionada
                                ? `${redeFiltroSelecionada.codigo} - ${redeFiltroSelecionada.nome}`
                                : ""
                            }
                            readOnly
                            placeholder="Nenhuma rede selecionada"
                            className="h-8 text-sm flex-1 min-w-0"
                          />
                          <Button
                            type="button"
                            onClick={abrirPopupRede}
                            className="h-8 shrink-0 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                          >
                            <Search className="w-4 h-4 mr-1" />
                            Pesquisar
                          </Button>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="text-sm font-semibold block mb-1" htmlFor="busca-modal-observacao-modo">
                        Observação
                      </label>
                      <select
                        id="busca-modal-observacao-modo"
                        value={modoFiltroObservacao}
                        onChange={(e) => {
                          const v = e.target.value as "" | "todos" | "selecionar";
                          setModoFiltroObservacao(v);
                          if (v !== "selecionar") setObservacaoFiltroSelecionada("");
                        }}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
                      >
                        <option value=""> </option>
                        <option value="todos">Todos</option>
                        <option value="selecionar">Selecionar...</option>
                      </select>
                      {modoFiltroObservacao === "selecionar" && (
                        <select
                          value={observacaoFiltroSelecionada}
                          onChange={(e) => setObservacaoFiltroSelecionada(e.target.value)}
                          className="w-full h-8 mt-2 text-sm border border-gray-300 rounded px-2 bg-white"
                        >
                          <option value="">Selecione uma observação...</option>
                          {observacoesAtivas.map((obs) => (
                            <option key={obs.id} value={obs.id}>
                              {obs.codigo} — {obs.titulo}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-semibold block mb-1" htmlFor="busca-modal-prestador-modo">
                        Prestador
                      </label>
                      <select
                        id="busca-modal-prestador-modo"
                        value={modoFiltroPrestador}
                        onChange={(e) => {
                          const v = e.target.value as "" | "todos" | "selecionar";
                          setModoFiltroPrestador(v);
                          if (v !== "selecionar") {
                            setPrestadorFiltroSelecionado(null);
                            setFiltroEnderecoPrestador("todos");
                          }
                        }}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
                      >
                        <option value=""> </option>
                        <option value="todos">Todos</option>
                        <option value="selecionar">Selecionar...</option>
                      </select>
                      {modoFiltroPrestador === "selecionar" && (
                        <>
                          <div className="flex gap-2 mt-2">
                            <Input
                              value={
                                prestadorFiltroSelecionado
                                  ? `${prestadorFiltroSelecionado.codigo} - ${prestadorFiltroSelecionado.nome}`
                                  : ""
                              }
                              readOnly
                              placeholder="Nenhum prestador selecionado"
                              className="h-8 text-sm flex-1 min-w-0"
                            />
                            <Button
                              type="button"
                              onClick={abrirPopupPrestador}
                              className="h-8 shrink-0 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                            >
                              <Search className="w-4 h-4 mr-1" />
                              Pesquisar
                            </Button>
                          </div>
                          {prestadorFiltroSelecionado && (
                            <div className="mt-2">
                              <label
                                className="text-sm font-medium block mb-1"
                                htmlFor="busca-modal-prestador-endereco"
                              >
                                Endereço
                              </label>
                              <select
                                id="busca-modal-prestador-endereco"
                                value={filtroEnderecoPrestador}
                                onChange={(e) => setFiltroEnderecoPrestador(e.target.value)}
                                className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
                              >
                                <option value="todos">Todos os endereços</option>
                                {prestadorFiltroSelecionado.enderecos.map((end) => (
                                  <option key={end} value={end}>
                                    {end}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-300 pt-4">
                  <p className="text-sm font-semibold text-[#008B8B] mb-3">Vigência da observação</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="text-sm font-semibold block mb-1" htmlFor="busca-modal-vigencia-modo">
                        Filtrar por vigência
                      </label>
                      <select
                        id="busca-modal-vigencia-modo"
                        value={modoFiltroVigencia}
                        onChange={(e) => {
                          const v = e.target.value as "" | "todos" | "periodo";
                          setModoFiltroVigencia(v);
                          if (v !== "periodo") {
                            setFiltroVigenciaDataInicio("");
                            setFiltroVigenciaDataFim("");
                          }
                        }}
                        className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
                      >
                        <option value=""> </option>
                        <option value="todos">Todos</option>
                        <option value="periodo">Informar período...</option>
                      </select>
                    </div>
                    {modoFiltroVigencia === "periodo" && (
                      <>
                        <div>
                          <label
                            className="text-sm font-medium block mb-1"
                            htmlFor="busca-modal-vigencia-ini"
                          >
                            Data início vigência
                          </label>
                          <Input
                            id="busca-modal-vigencia-ini"
                            type="date"
                            value={filtroVigenciaDataInicio}
                            onChange={(e) => setFiltroVigenciaDataInicio(e.target.value)}
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <label
                            className="text-sm font-medium block mb-1"
                            htmlFor="busca-modal-vigencia-fim"
                          >
                            Data fim vigência{" "}
                            <span className="text-gray-500 font-normal">(opcional)</span>
                          </label>
                          <Input
                            id="busca-modal-vigencia-fim"
                            type="date"
                            value={filtroVigenciaDataFim}
                            onChange={(e) => setFiltroVigenciaDataFim(e.target.value)}
                            className="h-8 text-sm"
                          />
                        </div>
                      </>
                    )}
                  </div>
                  {modoFiltroVigencia === "periodo" && (
                    <p className="text-xs text-gray-500 mt-2">
                      Retorna vínculos cuja vigência da observação do prestador ou do Guia Médico
                      intercepta o período informado.
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300 shrink-0">
              <Button
                type="button"
                onClick={() => setIsModalBuscaAvancadaOpen(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="button"
                onClick={aplicarBusca}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                Aplicar busca
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2 mt-8 pt-4 border-t border-gray-200">
        <Button
          type="button"
          onClick={() => setIsModalImportOpen(true)}
          className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
        >
          <Upload className="w-4 h-4 mr-1" />
          Importar Excel
        </Button>
        <Button
          type="button"
          onClick={exportarUltimos100Csv}
          disabled={ultimos100Exibicao.length === 0}
          className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4 mr-1" />
          Exportar Excel
        </Button>
      </div>
    </div>
  );
}