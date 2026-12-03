import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { History, Plus, Play, Search, X } from "lucide-react";
import { useObservacoesPrestadorRede } from "./ObservacoesPrestadorRedeContext";
import type {
  BuscaPrestadorRedeCriterio,
  ModoSelecao,
  Prestador,
  Rede,
  VinculoObservacao,
} from "./observacoesPrestadorRedeShared";
import { OBSERVACOES_MOCK, PRESTADORES_MOCK, REDES_MOCK } from "./observacoesPrestadorRedeShared";

export function ObservacoesPrestadorRede() {
  const navigate = useNavigate();
  const { vinculos, setVinculos, registrarHistorico } = useObservacoesPrestadorRede();

  const [filtrarPor, setFiltrarPor] = useState<"nenhum" | "rede" | "prestador">("rede");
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

  const executarBusca = () => {
    if (filtrarPor === "rede" && modoFiltroRede === "especifico" && !redeFiltroSelecionada) {
      toast.error("Selecione uma rede antes de executar a busca.");
      return;
    }
    if (filtrarPor === "prestador" && modoFiltroPrestador === "especifico" && !prestadorFiltroSelecionado) {
      toast.error("Selecione um prestador antes de executar a busca.");
      return;
    }
    const criterio: BuscaPrestadorRedeCriterio = {
      filtrarPor,
      modoFiltroRede,
      redeFiltroId: redeFiltroSelecionada?.id ?? null,
      modoFiltroPrestador,
      prestadorFiltroId: prestadorFiltroSelecionado?.id ?? null,
      filtroEnderecoPrestador,
    };
    navigate("resultado", { state: { criterio } });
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
          <Button
            type="button"
            onClick={executarBusca}
            className="h-9 text-sm bg-[#008B8B] hover:bg-[#007070] text-white"
          >
            <Play className="w-4 h-4 mr-2" />
            Executar
          </Button>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-4 max-w-2xl">
        Defina os filtros abaixo e clique em <strong>Executar</strong> para ver o resultado na próxima tela. Use{" "}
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
            onChange={(e) => setFiltrarPor(e.target.value as "nenhum" | "rede" | "prestador")}
            className="flex-1 min-w-0 h-8 text-sm border border-gray-300 rounded px-2 bg-white"
          >
            <option value="nenhum">Sem filtro</option>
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
    </div>
  );
}
