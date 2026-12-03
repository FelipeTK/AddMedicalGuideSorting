import { useMemo, useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Plus, Search, Trash2, X } from "lucide-react";

interface Prestador {
  id: string;
  codigo: string;
  nome: string;
  enderecos: string[];
}

interface Rede {
  id: string;
  codigo: string;
  nome: string;
}

interface Observacao {
  id: string;
  descricao: string;
  ativo: boolean;
}

interface VinculoObservacao {
  id: string;
  redeId: string | null;
  redeNome: string;
  prestadorId: string | null;
  prestadorCodigoExibicao: string;
  prestadorNomeExibicao: string;
  observacaoId: string;
  observacaoDescricao: string;
  endereco: string;
  ativo: boolean;
}

interface HistoricoAlteracao {
  id: string;
  dataHora: Date;
  usuario: string;
  prestador: string;
  observacao: string;
  rede: string;
  acao: string;
}

const PRESTADORES_MOCK: Prestador[] = [
  {
    id: "1",
    codigo: "9750233",
    nome: "Academia de Natacao Ginastica e Danca Aquavida Ltda",
    enderecos: ["Rua das Flores, 150 - Centro", "Av. Paulista, 2500 - Bela Vista"],
  },
  {
    id: "2",
    codigo: "9750239",
    nome: "Afonso Guilherme Neiva Malta",
    enderecos: ["Rua Monte Negro, 88 - Jardim América"],
  },
  {
    id: "3",
    codigo: "9750242",
    nome: "Aldalice de Almeida Simao Morbeck",
    enderecos: ["Rua Bahia, 300 - Setor Oeste", "Rua C-14, 67 - Bueno"],
  },
  {
    id: "4",
    codigo: "9750260",
    nome: "Caroline Santos Franca",
    enderecos: ["Av. Goiás, 1200 - Centro"],
  },
];

const REDES_MOCK: Rede[] = [
  { id: "1", codigo: "123", nome: "Rede Regional" },
  { id: "2", codigo: "124", nome: "Rede Nacional" },
  { id: "3", codigo: "125", nome: "Rede Preferencial" },
  { id: "4", codigo: "126", nome: "Rede Interior" },
];

const OBSERVACOES_MOCK: Observacao[] = [
  { id: "1", descricao: "Atendimento Urgencia e Emergencia", ativo: true },
  { id: "2", descricao: "Atendimento com agendamento previo", ativo: true },
  { id: "3", descricao: "Unidade com estacionamento", ativo: true },
];

type ModoSelecao = "todos" | "especifico";

export function ObservacoesPrestadorRede() {
  const [vinculos, setVinculos] = useState<VinculoObservacao[]>([
    {
      id: "123",
      redeId: null,
      redeNome: "Rede Regional",
      prestadorId: null,
      prestadorCodigoExibicao: "Todos",
      prestadorNomeExibicao: "Todos",
      observacaoId: "1",
      observacaoDescricao: "Descricao aqui",
      endereco: "Todos",
      ativo: true,
    },
  ]);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);
  const [historicoExpanded, setHistoricoExpanded] = useState(false);

  const [filtrarPor, setFiltrarPor] = useState<"rede" | "prestador">("rede");
  const [modoFiltroRede, setModoFiltroRede] = useState<ModoSelecao>("todos");
  const [modoFiltroPrestador, setModoFiltroPrestador] = useState<ModoSelecao>("todos");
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

  const vinculosFiltrados = useMemo(
    () =>
      vinculos.filter((item) => {
        if (filtrarPor === "rede") {
          return modoFiltroRede === "todos"
            ? true
            : !!redeFiltroSelecionada && item.redeId === redeFiltroSelecionada.id;
        }

        return modoFiltroPrestador === "todos"
          ? true
          : !!prestadorFiltroSelecionado && item.prestadorId === prestadorFiltroSelecionado.id;
      }),
    [
      vinculos,
      filtrarPor,
      modoFiltroRede,
      redeFiltroSelecionada,
      modoFiltroPrestador,
      prestadorFiltroSelecionado,
    ]
  );

  const formatarDataHora = (data: Date) =>
    new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(data);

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

  const registrarHistorico = (prestador: string, observacao: string, rede: string, acao: string) => {
    setHistorico((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        dataHora: new Date(),
        usuario: "Administrador do Sistema",
        prestador,
        observacao,
        rede,
        acao,
      },
      ...prev,
    ]);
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

      <h1 className="text-2xl font-bold mb-6 text-[#008B8B]">Vinculação de Observações de Prestador x Rede</h1>

      <div className="bg-gray-50 border border-gray-300 p-4 mb-6 space-y-4 max-w-2xl">
        <div>
          <span className="text-sm font-medium block mb-2">Filtrar por:</span>
          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="filtrarPor"
                checked={filtrarPor === "rede"}
                onChange={() => setFiltrarPor("rede")}
                className="w-4 h-4"
              />
              Rede
            </label>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="radio"
                name="filtrarPor"
                checked={filtrarPor === "prestador"}
                onChange={() => setFiltrarPor("prestador")}
                className="w-4 h-4"
              />
              Prestador
            </label>
          </div>
        </div>

        {filtrarPor === "rede" && (
          <div className="space-y-2">
            <label className="text-sm font-medium block" htmlFor="filtro-rede-modo">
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
              className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
            >
              <option value="todos">Todas</option>
              <option value="especifico">Buscar Rede</option>
            </select>
            {modoFiltroRede === "especifico" && (
              <div className="flex gap-2">
                <Input
                  value={redeFiltroSelecionada ? `${redeFiltroSelecionada.codigo} - ${redeFiltroSelecionada.nome}` : ""}
                  readOnly
                  placeholder="Nenhuma rede selecionada"
                  className="h-8 text-sm"
                />
                <Button
                  type="button"
                  onClick={() => abrirPopupRede("filtro")}
                  className="h-8 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                >
                  <Search className="w-4 h-4 mr-1" />
                  Pesquisar
                </Button>
              </div>
            )}
          </div>
        )}

        {filtrarPor === "prestador" && (
          <div className="space-y-2">
            <label className="text-sm font-medium block" htmlFor="filtro-prestador-modo">
              Prestador
            </label>
            <select
              id="filtro-prestador-modo"
              value={modoFiltroPrestador}
              onChange={(e) => {
                const v = e.target.value as ModoSelecao;
                setModoFiltroPrestador(v);
                if (v === "todos") setPrestadorFiltroSelecionado(null);
              }}
              className="w-full h-8 text-sm border border-gray-300 rounded px-2 bg-white"
            >
              <option value="todos">Todos</option>
              <option value="especifico">Buscar Prestador</option>
            </select>
            {modoFiltroPrestador === "especifico" && (
              <div className="flex gap-2">
                <Input
                  value={
                    prestadorFiltroSelecionado
                      ? `${prestadorFiltroSelecionado.codigo} - ${prestadorFiltroSelecionado.nome}`
                      : ""
                  }
                  readOnly
                  placeholder="Nenhum prestador selecionado"
                  className="h-8 text-sm"
                />
                <Button
                  type="button"
                  onClick={() => abrirPopupPrestador("filtro")}
                  className="h-8 bg-[#008B8B] hover:bg-[#007070] text-white text-sm"
                >
                  <Search className="w-4 h-4 mr-1" />
                  Pesquisar
                </Button>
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

      <div className="bg-white border border-gray-300 overflow-hidden mb-6">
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
            {vinculosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  Nenhum vínculo encontrado com os filtros informados
                </td>
              </tr>
            ) : (
              vinculosFiltrados.map((vinculo, index) => (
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
                    <button onClick={() => excluirVinculo(vinculo)} className="text-red-600 hover:text-red-800 p-1" title="Excluir Vínculo">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="border border-gray-300 mb-6">
        <button
          onClick={() => setHistoricoExpanded(!historicoExpanded)}
          className="w-full bg-[#008B8B] text-white px-4 py-2 flex items-center justify-between hover:bg-[#007070] transition-colors"
        >
          <span className="font-semibold">Histórico de Alterações</span>
          {historicoExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
        {historicoExpanded && (
          <div className="bg-white">
            {historico.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500">Nenhuma alteração registrada</div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="px-4 py-2 text-left font-semibold">Data/Hora</th>
                    <th className="px-4 py-2 text-left font-semibold">Usuário</th>
                    <th className="px-4 py-2 text-left font-semibold">Prestador</th>
                    <th className="px-4 py-2 text-left font-semibold">Observação</th>
                    <th className="px-4 py-2 text-left font-semibold">Rede</th>
                    <th className="px-4 py-2 text-left font-semibold">Ação</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.map((registro, index) => (
                    <tr key={registro.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                      <td className="px-4 py-2">{formatarDataHora(registro.dataHora)}</td>
                      <td className="px-4 py-2">{registro.usuario}</td>
                      <td className="px-4 py-2">{registro.prestador}</td>
                      <td className="px-4 py-2">{registro.observacao}</td>
                      <td className="px-4 py-2">{registro.rede}</td>
                      <td className="px-4 py-2">{registro.acao}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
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
