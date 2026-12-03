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
import { OBSERVACOES_MOCK, PRESTADORES_MOCK, REDES_MOCK } from "./observacoesPrestadorRedeShared";

export function ObservacoesPrestadorRede() {
  const navigate = useNavigate();
  const { vinculos, setVinculos, registrarHistorico } = useObservacoesPrestadorRede();

  const [filtrarPor, setFiltrarPor] = useState<"" | "rede" | "prestador">("");
  const [modoFiltroRede, setModoFiltroRede] = useState<ModoSelecao>("todos");
  const [modoFiltroPrestador, setModoFiltroPrestador] = useState<ModoSelecao>("todos");
  /** Só usado quando há prestador específico no filtro: "todos" ou texto do endereço */
  const [filtroEnderecoPrestador, setFiltroEnderecoPrestador] = useState<"todos" | string>("todos");
  const [redeFiltroSelecionada, setRedeFiltroSelecionada] = useState<Rede | null>(null);
  const [prestadorFiltroSelecionado, setPrestadorFiltroSelecionado] = useState<Prestador | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [observacaoSelecionada, setObservacaoSelecionada] = useState("");
  const [tipoVinculoRede, setTipoVinculoRede] = useState<ModoSelecao>("todos");
  const [tipoVinculoPrestador, setTipoVinculoPrestador] = useState<ModoSelecao>("todos");
  const [redeSelecionadaModal, setRedeSelecionadaModal] = useState<Rede | null>(null);
  const [prestadorSelecionadoModal, setPrestadorSelecionadoModal] = useState<Prestador | null>(null);
  const [enderecoSelecionado, setEnderecoSelecionado] = useState("todos");

  const [popupRedeAberto, setPopupRedeAberto] = useState(false);
  const [popupPrestadorAberto, setPopupPrestadorAberto] = useState(false);
  const [buscaPopupRede, setBuscaPopupRede] = useState("");
  const [buscaPopupPrestador, setBuscaPopupPrestador] = useState("");
  const [destinoPopupRede, setDestinoPopupRede] = useState<"filtro" | "modal">("filtro");
  const [destinoPopupPrestador, setDestinoPopupPrestador] = useState<"filtro" | "modal">("filtro");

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

  // Lógica para filtrar vinculos baseado nos critérios
  const vinculosFiltrados = useMemo(() => {
    // Se não há filtro definido, não exibir nada
    if (!filtrarPor) return [];

    let resultado = vinculos;

    if (filtrarPor === "rede") {
      if (modoFiltroRede === "especifico" && redeFiltroSelecionada) {
        resultado = resultado.filter(v => v.redeId === redeFiltroSelecionada.id || v.redeId === null);
      }
    } else if (filtrarPor === "prestador") {
      if (modoFiltroPrestador === "especifico" && prestadorFiltroSelecionado) {
        resultado = resultado.filter(v => {
          // Incluir vínculos que são "Todos" ou que correspondem ao prestador específico
          if (v.prestadorId === null) return true;
          if (v.prestadorId !== prestadorFiltroSelecionado.id) return false;
          
          // Filtro de endereço
          if (filtroEnderecoPrestador === "todos") return true;
          return v.endereco === filtroEnderecoPrestador;
        });
      }
    }

    return resultado;
  }, [vinculos, filtrarPor, modoFiltroRede, redeFiltroSelecionada, modoFiltroPrestador, prestadorFiltroSelecionado, filtroEnderecoPrestador]);

  // Filtros adicionais de refinamento
  const [filtroId, setFiltroId] = useState("");
  const [filtroRede, setFiltroRede] = useState("");
  const [filtroPrestador, setFiltroPrestador] = useState("");
  const [filtroDescricao, setFiltroDescricao] = useState("");
  const [filtroEndereco, setFiltroEndereco] = useState("");

  const listaExibida = useMemo(() => {
    const idQ = filtroId.trim().toLowerCase();
    const redeQ = filtroRede.trim().toLowerCase();
    const prestQ = filtroPrestador.trim().toLowerCase();
    const descQ = filtroDescricao.trim().toLowerCase();
    const endQ = filtroEndereco.trim().toLowerCase();

    return vinculosFiltrados.filter((item) => {
      const prestadorTexto =
        item.prestadorCodigoExibicao === "Todos"
          ? "todos"
          : `${item.prestadorCodigoExibicao} ${item.prestadorNomeExibicao}`.toLowerCase();

      if (idQ && !item.id.toLowerCase().includes(idQ)) return false;
      if (redeQ && !item.redeNome.toLowerCase().includes(redeQ)) return false;
      if (prestQ && !prestadorTexto.includes(prestQ)) return false;
      if (descQ && !item.observacaoDescricao.toLowerCase().includes(descQ)) return false;
      if (endQ && !item.endereco.toLowerCase().includes(endQ)) return false;
      return true;
    });
  }, [vinculosFiltrados, filtroId, filtroRede, filtroPrestador, filtroDescricao, filtroEndereco]);

  const abrirPopupRede = (destino: "filtro" | "modal") => {
    setDestinoPopupRede(destino);
    setBuscaPopupRede("");
    setPopupRedeAberto(true);
  };

  const abrirPopupPrestador = (destino: "filtro" | "modal") => {
    setDestinoPopupPrestador(destino);
    setBuscaPopupPrestador("");
    setPopupPrestadorAberto(true);
  };

  const selecionarRedePopup = (rede: Rede) => {
    if (destinoPopupRede === "filtro") {
      setRedeFiltroSelecionada(rede);
    } else {
      setRedeSelecionadaModal(rede);
    }
    setPopupRedeAberto(false);
  };

  const selecionarPrestadorPopup = (prestador: Prestador) => {
    if (destinoPopupPrestador === "filtro") {
      setPrestadorFiltroSelecionado(prestador);
      setFiltroEnderecoPrestador("todos");
    } else {
      setPrestadorSelecionadoModal(prestador);
      setEnderecoSelecionado("todos");
    }
    setPopupPrestadorAberto(false);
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
      redeNome: tipoVinculoRede === "todos" ? "Rede Regional" : redeSelecionadaModal!.nome,
      prestadorId: tipoVinculoPrestador === "todos" ? null : prestadorSelecionadoModal!.id,
      prestadorCodigoExibicao:
        tipoVinculoPrestador === "todos" ? "Todos" : prestadorSelecionadoModal!.codigo,
      prestadorNomeExibicao:
        tipoVinculoPrestador === "todos" ? "Todos" : prestadorSelecionadoModal!.nome,
      observacaoId: observacao.id,
      observacaoDescricao: observacao.descricao,
      endereco: enderecoExibicao,
      ativo: true,
    };

    const duplicado = vinculos.some(
      (item) =>
        item.redeId === novoVinculo.redeId &&
        item.prestadorId === novoVinculo.prestadorId &&
        item.observacaoId === novoVinculo.observacaoId &&
        item.endereco === novoVinculo.endereco
    );
    if (duplicado) {
      toast.error("Já existe vínculo com os mesmos dados.");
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

    const cabecalho = "ID do Vínculo,Cod Rede,Nome Rede,Cod Prestador,Nome Prestador,Cod Observação,Observação,Endereço\n";
    const linhas = listaExibida.map((vinculo) => {
      const codRede = REDES_MOCK.find(r => r.id === vinculo.redeId)?.codigo || "-";
      const codPrestador = vinculo.prestadorCodigoExibicao === "Todos" ? "-" : vinculo.prestadorCodigoExibicao;
      const nomePrestador = vinculo.prestadorNomeExibicao;
      const codObservacao = vinculo.observacaoId;
      const observacao = vinculo.observacaoDescricao;

      return `${vinculo.id},${codRede},${vinculo.redeNome},${codPrestador},${nomePrestador},${codObservacao},"${observacao}",${vinculo.endereco}`;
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

      dadosLinhas.forEach((linha) => {
        const colunas = linha.split(",").map(col => col.trim());
        if (colunas.length < 3) return;

        const [codRede, codPrestador, codObservacao] = colunas;

        // Busca rede
        const rede = REDES_MOCK.find(r => r.codigo === codRede);
        // Busca prestador
        const prestador = codPrestador === "-" || codPrestador === "" ? null : PRESTADORES_MOCK.find(p => p.codigo === codPrestador);
        // Busca observação
        const observacao = OBSERVACOES_MOCK.find(o => o.id === codObservacao);

        if (!observacao) {
          erros++;
          return;
        }

        const novoVinculo: VinculoObservacao = {
          id: `${Date.now()}-${importados}`,
          redeId: rede?.id || null,
          redeNome: rede?.nome || "Rede Regional",
          prestadorId: prestador?.id || null,
          prestadorCodigoExibicao: prestador?.codigo || "Todos",
          prestadorNomeExibicao: prestador?.nome || "Todos",
          observacaoId: observacao.id,
          observacaoDescricao: observacao.descricao,
          endereco: "Todos",
          ativo: true,
        };

        // Verifica duplicados
        const duplicado = vinculos.some(
          (item) =>
            item.redeId === novoVinculo.redeId &&
            item.prestadorId === novoVinculo.prestadorId &&
            item.observacaoId === novoVinculo.observacaoId &&
            item.endereco === novoVinculo.endereco
        );

        if (!duplicado) {
          setVinculos((prev) => [...prev, novoVinculo]);
          registrarHistorico(
            novoVinculo.prestadorNomeExibicao,
            novoVinculo.observacaoDescricao,
            novoVinculo.redeNome,
            "Importação em Lote"
          );
          importados++;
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

      <div className="bg-gray-50 border border-gray-300 p-4 mb-6 space-y-4 max-w-2xl">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium shrink-0 w-32 text-right" htmlFor="filtro-por-principal">
            Filtrar por:
          </label>
          <select
            id="filtro-por-principal"
            value={filtrarPor}
            onChange={(e) => setFiltrarPor(e.target.value as "" | "rede" | "prestador")}
            className="flex-1 min-w-0 h-8 text-sm border border-gray-300 rounded px-2 bg-white"
          >
            <option value="">Selecione...</option>
            <option value="rede">Rede</option>
            <option value="prestador">Prestador</option>
          </select>
        </div>

        {filtrarPor === "rede" && (
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium shrink-0 w-32 text-right" htmlFor="filtro-rede-modo">
                Rede
              </label>
              <select
                id="filtro-rede-modo"
                value={modoFiltroRede}
                onChange={(e) => {
                  const v = e.target.value as ModoSelecao;
                  setModoFiltroRede(v);
                  if (v === "todos") setRedeFiltroSelecionada(null);
                }}
                className="flex-1 min-w-0 h-8 text-sm border border-gray-300 rounded px-2 bg-white"
              >
                <option value="todos">Todas</option>
                <option value="especifico">Buscar Rede</option>
              </select>
            </div>
            {modoFiltroRede === "especifico" && (
              <div className="flex items-center gap-3">
                <span className="shrink-0 w-32" aria-hidden="true" />
                <div className="flex flex-1 min-w-0 gap-2">
                  <Input
                    value={redeFiltroSelecionada ? `${redeFiltroSelecionada.codigo} - ${redeFiltroSelecionada.nome}` : ""}
                    readOnly
                    placeholder="Nenhuma rede selecionada"
                    className="h-8 text-sm flex-1 min-w-0"
                  />
                  <Button
                    type="button"
                    onClick={() => abrirPopupRede("filtro")}
                    className="h-8 shrink-0 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                  >
                    <Search className="w-4 h-4 mr-1" />
                    Pesquisar
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {filtrarPor === "prestador" && (
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <label className="text-sm font-medium shrink-0 w-32 text-right" htmlFor="filtro-prestador-modo">
                Prestador
              </label>
              <select
                id="filtro-prestador-modo"
                value={modoFiltroPrestador}
                onChange={(e) => {
                  const v = e.target.value as ModoSelecao;
                  setModoFiltroPrestador(v);
                  if (v === "todos") {
                    setPrestadorFiltroSelecionado(null);
                    setFiltroEnderecoPrestador("todos");
                  }
                }}
                className="flex-1 min-w-0 h-8 text-sm border border-gray-300 rounded px-2 bg-white"
              >
                <option value="todos">Todos</option>
                <option value="especifico">Buscar Prestador</option>
              </select>
            </div>
            {modoFiltroPrestador === "especifico" && (
              <div className="flex items-center gap-3">
                <span className="shrink-0 w-32" aria-hidden="true" />
                <div className="flex flex-1 min-w-0 gap-2">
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
                    onClick={() => abrirPopupPrestador("filtro")}
                    className="h-8 shrink-0 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                  >
                    <Search className="w-4 h-4 mr-1" />
                    Pesquisar
                  </Button>
                </div>
              </div>
            )}
            {modoFiltroPrestador === "especifico" && prestadorFiltroSelecionado && (
              <div className="flex items-center gap-3">
                <label className="text-sm font-medium shrink-0 w-32 text-right" htmlFor="filtro-prestador-endereco">
                  Endereço
                </label>
                <select
                  id="filtro-prestador-endereco"
                  value={filtroEnderecoPrestador}
                  onChange={(e) => setFiltroEnderecoPrestador(e.target.value)}
                  className="flex-1 min-w-0 h-8 text-sm border border-gray-300 rounded px-2 bg-white"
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
          </div>
        )}
      </div>

      <div className="flex justify-end mb-4">
        <Button onClick={abrirModalNovoVinculo} className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm">
          <Plus className="w-4 h-4 mr-1" />
          Novo Vínculo
        </Button>
      </div>

      {/* Área de resultados - só exibe se há filtros aplicados */}
      {filtrarPor && (
        <>
          <div className="flex justify-between items-center mb-4">
            <div className="flex gap-2">
              <Button
                type="button"
                onClick={() => setIsModalImportOpen(true)}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm"
              >
                <Upload className="w-4 h-4 mr-1" />
                Importar CSV
              </Button>
              <Button
                type="button"
                onClick={exportarCSV}
                disabled={listaExibida.length === 0}
                className="bg-[#006400] hover:bg-[#005000] text-white h-8 px-4 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-4 h-4 mr-1" />
                Exportar CSV
              </Button>
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-300 p-4 mb-4">
            <p className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Search className="w-4 h-4" />
              Refinar resultado
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">ID do vínculo</label>
                <Input value={filtroId} onChange={(e) => setFiltroId(e.target.value)} placeholder="Filtrar..." className="h-8 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Rede</label>
                <Input value={filtroRede} onChange={(e) => setFiltroRede(e.target.value)} placeholder="Filtrar..." className="h-8 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Prestador</label>
                <Input
                  value={filtroPrestador}
                  onChange={(e) => setFiltroPrestador(e.target.value)}
                  placeholder="Código ou nome..."
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Descrição</label>
                <Input
                  value={filtroDescricao}
                  onChange={(e) => setFiltroDescricao(e.target.value)}
                  placeholder="Filtrar..."
                  className="h-8 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Endereço</label>
                <Input
                  value={filtroEndereco}
                  onChange={(e) => setFiltroEndereco(e.target.value)}
                  placeholder="Filtrar..."
                  className="h-8 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-300 overflow-hidden mb-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#008B8B] text-white">
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">ID do Vínculo</th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Rede</th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Prestador</th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Descrição</th>
                  <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Endereço</th>
                  <th className="px-4 py-2 text-center font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {listaExibida.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                      Nenhum registro encontrado com os filtros atuais.
                    </td>
                  </tr>
                ) : (
                  listaExibida.map((vinculo, index) => (
                    <tr key={vinculo.id} className={`${index % 2 === 0 ? "bg-white" : "bg-gray-50"} border-b border-gray-200`}>
                      <td className="px-4 py-2 border-r border-gray-200">{vinculo.id}</td>
                      <td className="px-4 py-2 border-r border-gray-200">{vinculo.redeNome}</td>
                      <td className="px-4 py-2 border-r border-gray-200">
                        {vinculo.prestadorCodigoExibicao === "Todos"
                          ? "Todos"
                          : `${vinculo.prestadorCodigoExibicao} - ${vinculo.prestadorNomeExibicao}`}
                      </td>
                      <td className="px-4 py-2 border-r border-gray-200">{vinculo.observacaoDescricao}</td>
                      <td className="px-4 py-2 border-r border-gray-200">{vinculo.endereco}</td>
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
                      {obs.id} - {obs.descricao}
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
                    Cod Rede,Cod Prestador,Cod Observacao
                  </code>
                </div>

                <div className="bg-white border border-gray-300 rounded p-3 mb-3">
                  <p className="text-xs font-semibold text-gray-700 mb-2">Exemplo de dados:</p>
                  <code className="block bg-gray-100 p-2 rounded text-xs font-mono text-gray-900 whitespace-pre">
{`Cod Rede,Cod Prestador,Cod Observacao
RR-001,PREST-123,OBS-001
RR-002,PREST-456,OBS-002
RR-001,-,OBS-003`}
                  </code>
                </div>

                <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                  <li>Use <strong>vírgula (,)</strong> como separador de colunas</li>
                  <li>Para vincular a <strong>todos os prestadores</strong>, use <strong>"-"</strong> no campo Cod Prestador</li>
                  <li>Certifique-se de que os códigos de Rede, Prestador e Observação existem no sistema</li>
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