import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { History, Plus, Search, X, Trash2, Upload, Download } from "lucide-react";
import { useObservacoesPrestadorRede } from "./ObservacoesPrestadorRedeContext";
import type {
  ModoSelecao,
  Prestador,
  Rede,
  VinculoObservacao,
} from "./observacoesPrestadorRedeShared";
import {
  OBSERVACOES_MOCK,
  PRESTADORES_MOCK,
  REDES_MOCK,
  codEnderecoPrestadorDoVinculo,
  codigoObservacaoDoVinculo,
  codigoRedeDoVinculo,
} from "./observacoesPrestadorRedeShared";

export function ObservacoesPrestadorRede() {
  const navigate = useNavigate();
  const { vinculos, setVinculos, registrarHistorico } = useObservacoesPrestadorRede();

  const [buscaAplicada, setBuscaAplicada] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [modoFiltroVinculo, setModoFiltroVinculo] = useState<"" | "todos" | "selecionar">("");
  const [modoFiltroRede, setModoFiltroRede] = useState<"" | "todos" | "selecionar">("");
  const [modoFiltroPrestador, setModoFiltroPrestador] = useState<"" | "todos" | "selecionar">("");
  const [modoFiltroObservacao, setModoFiltroObservacao] = useState<"" | "todos" | "selecionar">("");
  /** Só usado quando há prestador específico no filtro: "todos" ou texto do endereço */
  const [filtroEnderecoPrestador, setFiltroEnderecoPrestador] = useState<"todos" | string>("todos");
  const [vinculoFiltroSelecionado, setVinculoFiltroSelecionado] = useState("");
  const [redeFiltroSelecionada, setRedeFiltroSelecionada] = useState<Rede | null>(null);
  const [prestadorFiltroSelecionado, setPrestadorFiltroSelecionado] = useState<Prestador | null>(null);
  const [observacaoFiltroSelecionada, setObservacaoFiltroSelecionada] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [observacaoSelecionada, setObservacaoSelecionada] = useState("");
  const [tipoVinculoRede, setTipoVinculoRede] = useState<ModoSelecao>("todos");
  const [tipoVinculoPrestador, setTipoVinculoPrestador] = useState<ModoSelecao>("todos");
  const [redeSelecionadaModal, setRedeSelecionadaModal] = useState<Rede | null>(null);
  const [prestadorSelecionadoModal, setPrestadorSelecionadoModal] = useState<Prestador | null>(null);
  const [enderecoSelecionado, setEnderecoSelecionado] = useState("todos");

  const [popupRedeAberto, setPopupRedeAberto] = useState(false);
  const [popupPrestadorAberto, setPopupPrestadorAberto] = useState(false);
  const [popupVinculoAberto, setPopupVinculoAberto] = useState(false);
  const [buscaPopupRede, setBuscaPopupRede] = useState("");
  const [buscaPopupPrestador, setBuscaPopupPrestador] = useState("");
  const [buscaPopupVinculo, setBuscaPopupVinculo] = useState("");
  const [destinoPopupRede, setDestinoPopupRede] = useState<"busca" | "modal">("busca");
  const [destinoPopupPrestador, setDestinoPopupPrestador] = useState<"busca" | "modal">("busca");

  const [isModalImportOpen, setIsModalImportOpen] = useState(false);

  const observacoesAtivas = OBSERVACOES_MOCK.filter((item) => item.ativo);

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

  const ITENS_POR_PAGINA = 6;
  const totalPaginas = Math.max(1, Math.ceil(listaExibida.length / ITENS_POR_PAGINA));
  const paginaSegura = Math.min(paginaAtual, totalPaginas);
  const inicioPagina = (paginaSegura - 1) * ITENS_POR_PAGINA;
  const fimPagina = inicioPagina + ITENS_POR_PAGINA;
  const listaPaginada = listaExibida.slice(inicioPagina, fimPagina);

  const abrirPopupRede = (destino: "busca" | "modal") => {
    setDestinoPopupRede(destino);
    setBuscaPopupRede("");
    setPopupRedeAberto(true);
  };

  const abrirPopupPrestador = (destino: "busca" | "modal") => {
    setDestinoPopupPrestador(destino);
    setBuscaPopupPrestador("");
    setPopupPrestadorAberto(true);
  };

  const abrirPopupVinculo = () => {
    setBuscaPopupVinculo("");
    setPopupVinculoAberto(true);
  };

  const selecionarRedePopup = (rede: Rede) => {
    if (destinoPopupRede === "busca") {
      setRedeFiltroSelecionada(rede);
    } else {
      setRedeSelecionadaModal(rede);
    }
    setPopupRedeAberto(false);
  };

  const selecionarPrestadorPopup = (prestador: Prestador) => {
    if (destinoPopupPrestador === "busca") {
      setPrestadorFiltroSelecionado(prestador);
      setFiltroEnderecoPrestador("todos");
    } else {
      setPrestadorSelecionadoModal(prestador);
      setEnderecoSelecionado("todos");
    }
    setPopupPrestadorAberto(false);
  };

  const selecionarVinculoPopup = (id: string) => {
    setVinculoFiltroSelecionado(id);
    setPopupVinculoAberto(false);
  };

  const abrirModalNovoVinculo = () => {
    setObservacaoSelecionada("");
    setTipoVinculoRede("todos");
    setTipoVinculoPrestador("todos");
    setRedeSelecionadaModal(null);
    setPrestadorSelecionadoModal(null);
    setEnderecoSelecionado("todos");
    setIsModalOpen(true);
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
    setPaginaAtual(1);
    setBuscaAplicada(true);
  };

  const handleSalvarVinculo = () => {
    if (!observacaoSelecionada) {
      toast.error("Selecione a observação.");
      return;
    }
    if (tipoVinculoRede === "especifico" && !redeSelecionadaModal) {
      toast.error("Selecione uma rede específica.");
      return;
    }
    if (tipoVinculoPrestador === "especifico" && !prestadorSelecionadoModal) {
      toast.error("Selecione um prestador específico.");
      return;
    }

    const observacao = OBSERVACOES_MOCK.find((item) => item.id === observacaoSelecionada);
    if (!observacao) {
      toast.error("Observação inválida.");
      return;
    }

    const enderecoExibicao =
      tipoVinculoPrestador === "todos" || enderecoSelecionado === "todos"
        ? "Todos"
        : enderecoSelecionado;

    const novoVinculo: VinculoObservacao = {
      id: `${Date.now()}`,
      redeId: tipoVinculoRede === "todos" ? null : redeSelecionadaModal!.id,
      redeNome: tipoVinculoRede === "todos" ? "Todas as Redes" : redeSelecionadaModal!.nome,
      prestadorId: tipoVinculoPrestador === "todos" ? null : prestadorSelecionadoModal!.id,
      prestadorCodigoExibicao:
        tipoVinculoPrestador === "todos" ? "Todos" : prestadorSelecionadoModal!.codigo,
      prestadorNomeExibicao:
        tipoVinculoPrestador === "todos" ? "Todos" : prestadorSelecionadoModal!.nome,
      observacaoId: observacao.id,
      observacaoTitulo: observacao.titulo,
      observacaoDescricao: observacao.descricao,
      dataInicio: observacao.dataInicio,
      dataFim: observacao.dataFim,
      endereco: enderecoExibicao,
      ativo: true,
    };

    const mensagemBloqueio = validarBloqueioNovoVinculo(novoVinculo, vinculos);
    if (mensagemBloqueio) {
      toast.error(mensagemBloqueio);
      return;
    }

    setVinculos((prev) => [...prev, novoVinculo]);
    registrarHistorico(
      novoVinculo.prestadorNomeExibicao,
      novoVinculo.observacaoDescricao,
      novoVinculo.redeNome,
      "Inclusão de Vínculo"
    );
    setIsModalOpen(false);
    toast.success("Vínculo criado com sucesso.");
  };

  const excluirVinculo = (vinculo: VinculoObservacao) => {
    if (!confirm(`Deseja realmente excluir o vínculo ${vinculo.id}?`)) return;
    setVinculos((prev) => prev.filter((item) => item.id !== vinculo.id));
    registrarHistorico(
      vinculo.prestadorNomeExibicao,
      vinculo.observacaoDescricao,
      vinculo.redeNome,
      "Exclusão de Vínculo"
    );
    toast.success("Vínculo excluído com sucesso.");
  };

  const exportarCSV = () => {
    if (listaExibida.length === 0) {
      toast.error("Não há dados para exportar.");
      return;
    }

    const cabecalho =
      "ID,Título,Código observação,Código rede,Código prestador,Cód. endereço prestador,Dt início,Dt fim\n";
    const linhas = listaExibida.map((vinculo) => {
      const codRede = codigoRedeDoVinculo(vinculo);
      const codPrestador =
        vinculo.prestadorCodigoExibicao === "Todos" ? "Todos" : vinculo.prestadorCodigoExibicao;
      const titulo = vinculo.observacaoTitulo;
      const codObs = codigoObservacaoDoVinculo(vinculo);
      const codEnd = codEnderecoPrestadorDoVinculo(vinculo);
      const dataInicio = vinculo.dataInicio ? new Intl.DateTimeFormat("pt-BR").format(vinculo.dataInicio) : "-";
      const dataFim = vinculo.dataFim ? new Intl.DateTimeFormat("pt-BR").format(vinculo.dataFim) : "-";

      return `${vinculo.id},"${titulo.replace(/"/g, '""')}",${codObs},${codRede},${codPrestador},${codEnd},${dataInicio},${dataFim}`;
    }).join("\n");

    const csvContent = cabecalho + linhas;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    
    link.setAttribute("href", url);
    link.setAttribute("download", `vinculos_observacoes_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("CSV exportado com sucesso!");
  };

  const handleImportarCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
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
        <span className="font-semibold text-black">Observações de Prestador x Rede</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">Vinculação de Observações de Prestador x Rede</h1>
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

      <p className="text-sm text-gray-600 mb-4 max-w-2xl">
        Defina os filtros abaixo para visualizar os vínculos correspondentes. Use{" "}
        <strong>Histórico</strong> para consultar alterações e auditoria.
      </p>

      <div className="bg-gray-50 border border-gray-300 p-4 mb-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-semibold block mb-1" htmlFor="busca-vinculo-modo">
                Vínculo
              </label>
              <select
                id="busca-vinculo-modo"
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
              <label className="text-sm font-semibold block mb-1" htmlFor="busca-rede-modo">
                Rede
              </label>
              <select
                id="busca-rede-modo"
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
                    value={redeFiltroSelecionada ? `${redeFiltroSelecionada.codigo} - ${redeFiltroSelecionada.nome}` : ""}
                    readOnly
                    placeholder="Nenhuma rede selecionada"
                    className="h-8 text-sm flex-1 min-w-0"
                  />
                  <Button
                    type="button"
                    onClick={() => abrirPopupRede("busca")}
                    className="h-8 shrink-0 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                  >
                    <Search className="w-4 h-4 mr-1" />
                    Pesquisar
                  </Button>
                </div>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold block mb-1" htmlFor="busca-observacao-modo">
                Observação
              </label>
              <select
                id="busca-observacao-modo"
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
              <label className="text-sm font-semibold block mb-1" htmlFor="busca-prestador-modo">
                Prestador
              </label>
              <select
                id="busca-prestador-modo"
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
                      onClick={() => abrirPopupPrestador("busca")}
                      className="h-8 shrink-0 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                    >
                      <Search className="w-4 h-4 mr-1" />
                      Pesquisar
                    </Button>
                  </div>
                  {prestadorFiltroSelecionado && (
                    <div className="mt-2">
                      <label className="text-sm font-medium block mb-1" htmlFor="busca-prestador-endereco">
                        Endereço
                      </label>
                      <select
                        id="busca-prestador-endereco"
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

        <div className="flex justify-end">
          <Button onClick={aplicarBusca} className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm">
            Aplicar busca
          </Button>
        </div>
      </div>

      {/* Área de resultados - só exibe se há filtros aplicados */}
      {buscaAplicada && (
        <>
          <div className="flex justify-end mb-4">
            <Button onClick={abrirModalNovoVinculo} className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm">
              <Plus className="w-4 h-4 mr-1" />
              Novo Vínculo
            </Button>
          </div>

          <div className="bg-white border border-gray-300 overflow-hidden mb-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#008B8B] text-white">
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">ID</th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Título</th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">
                    codigo observação
                  </th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">
                    codigo rede
                  </th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">
                    codigo_prestador
                  </th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400 whitespace-nowrap">
                    cod_endereco_prestador
                  </th>
                  <th className="px-4 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">
                    dt_inicio
                  </th>
                  <th className="px-4 py-2 text-center font-semibold border-r border-gray-400 whitespace-nowrap">
                    dt_fim
                  </th>
                  <th className="px-4 py-2 text-center font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {listaPaginada.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-8 text-center text-gray-500">
                      Nenhum registro encontrado com os filtros atuais.
                    </td>
                  </tr>
                ) : (
                  listaPaginada.map((vinculo, index) => (
                    <tr key={vinculo.id} className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} border-b border-gray-200`}>
                      <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs">{vinculo.id}</td>
                      <td className="px-4 py-2 border-r border-gray-200 font-semibold">{vinculo.observacaoTitulo}</td>
                      <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs whitespace-nowrap">
                        {codigoObservacaoDoVinculo(vinculo)}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs whitespace-nowrap">
                        {codigoRedeDoVinculo(vinculo)}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200 font-mono text-xs whitespace-nowrap">
                        {vinculo.prestadorCodigoExibicao === "Todos"
                          ? "Todos"
                          : vinculo.prestadorCodigoExibicao}
                      </td>
                      <td
                        className="px-4 py-2 border-r border-gray-200 font-mono text-xs whitespace-nowrap max-w-[120px] truncate"
                        title={vinculo.endereco}
                      >
                        {codEnderecoPrestadorDoVinculo(vinculo)}
                      </td>
                      <td className="px-4 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                        {vinculo.dataInicio ? new Intl.DateTimeFormat("pt-BR").format(vinculo.dataInicio) : "-"}
                      </td>
                      <td className="px-4 py-2 text-center border-r border-gray-200 text-xs whitespace-nowrap">
                        {vinculo.dataFim ? new Intl.DateTimeFormat("pt-BR").format(vinculo.dataFim) : "-"}
                      </td>
                      <td className="px-4 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => excluirVinculo(vinculo)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Excluir vínculo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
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

          <div className="flex justify-start items-center mb-4">
            <div className="flex gap-2">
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
                onClick={exportarCSV}
                disabled={listaExibida.length === 0}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-1" />
                Exportar Excel
              </Button>
            </div>
          </div>

          <p className="text-xs text-gray-500">
            Total após refinamento: {listaExibida.length} registro(s).
          </p>
        </>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white border-2 border-gray-400 shadow-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="bg-[#008B8B] text-white px-4 py-3 flex items-center justify-between sticky top-0">
              <h2 className="font-semibold">Novo Vínculo</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-white hover:text-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium block mb-1">Observação *</label>
                <select
                  value={observacaoSelecionada}
                  onChange={(e) => setObservacaoSelecionada(e.target.value)}
                  className="w-full h-8 text-sm border border-gray-300 rounded px-2"
                >
                  <option value="">Selecione uma observação...</option>
                  {observacoesAtivas.map((obs) => (
                    <option key={obs.id} value={obs.id}>
                      {obs.codigo} — {obs.titulo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="border border-gray-300 rounded p-3 bg-gray-50">
                <label className="text-sm font-semibold block mb-2" htmlFor="modal-rede-modo">
                  Rede
                </label>
                <select
                  id="modal-rede-modo"
                  value={tipoVinculoRede}
                  onChange={(e) => {
                    const v = e.target.value as ModoSelecao;
                    setTipoVinculoRede(v);
                    if (v === "todos") setRedeSelecionadaModal(null);
                  }}
                  className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white mb-2"
                >
                  <option value="todos">Todas as redes</option>
                  <option value="especifico">Buscar Rede</option>
                </select>
                {tipoVinculoRede === "especifico" && (
                  <div className="flex gap-2">
                    <Input
                      value={redeSelecionadaModal ? `${redeSelecionadaModal.codigo} - ${redeSelecionadaModal.nome}` : ""}
                      readOnly
                      placeholder="Selecione a rede"
                      className="h-8 text-sm"
                    />
                    <Button type="button" onClick={() => abrirPopupRede("modal")} className="h-8 bg-[#008B8B] hover:bg-[#007070] text-white text-sm">
                      <Search className="w-4 h-4 mr-1" />
                      Pesquisar Rede
                    </Button>
                  </div>
                )}
              </div>

              <div className="border border-gray-300 rounded p-3 bg-gray-50">
                <label className="text-sm font-semibold block mb-2" htmlFor="modal-prestador-modo">
                  Prestador
                </label>
                <select
                  id="modal-prestador-modo"
                  value={tipoVinculoPrestador}
                  onChange={(e) => {
                    const v = e.target.value as ModoSelecao;
                    setTipoVinculoPrestador(v);
                    if (v === "todos") {
                      setPrestadorSelecionadoModal(null);
                      setEnderecoSelecionado("todos");
                    }
                  }}
                  className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white mb-2"
                >
                  <option value="todos">Todos os prestadores</option>
                  <option value="especifico">Buscar Prestador</option>
                </select>
                {tipoVinculoPrestador === "especifico" && (
                  <>
                    <div className="flex gap-2 mb-2">
                      <Input
                        value={
                          prestadorSelecionadoModal
                            ? `${prestadorSelecionadoModal.codigo} - ${prestadorSelecionadoModal.nome}`
                            : ""
                        }
                        readOnly
                        placeholder="Selecione o prestador"
                        className="h-8 text-sm"
                      />
                      <Button type="button" onClick={() => abrirPopupPrestador("modal")} className="h-8 bg-[#008B8B] hover:bg-[#007070] text-white text-sm">
                        <Search className="w-4 h-4 mr-1" />
                        Pesquisar Prestador
                      </Button>
                    </div>
                    {prestadorSelecionadoModal && (
                      <div className="mt-2 rounded border border-gray-400 bg-white overflow-hidden">
                        <div className="bg-gray-200 text-gray-900 px-3 py-1.5 text-sm font-semibold border-b border-gray-400">
                          Endereço do prestador
                        </div>
                        <div className="p-3 bg-gray-50">
                          <select
                            id="modal-endereco-prestador"
                            aria-label="Endereço do prestador"
                            value={enderecoSelecionado}
                            onChange={(e) => setEnderecoSelecionado(e.target.value)}
                            className="w-full min-h-10 text-sm font-medium border border-gray-400 rounded px-3 py-2 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-gray-600"
                          >
                            <option value="todos">Todos os endereços</option>
                            {prestadorSelecionadoModal.enderecos.map((endereco) => (
                              <option key={endereco} value={endereco}>
                                {endereco}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="bg-gray-100 px-6 py-3 flex justify-end gap-2 border-t border-gray-300 sticky bottom-0">
              <Button onClick={() => setIsModalOpen(false)} className="bg-gray-500 hover:bg-gray-600 text-white h-8 px-4 text-sm">
                Cancelar
              </Button>
              <Button onClick={handleSalvarVinculo} className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm">
                Salvar Vínculo
              </Button>
            </div>
          </div>
        </div>
      )}

      {popupRedeAberto && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60]">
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60]">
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
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[60]">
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
    </div>
  );
}