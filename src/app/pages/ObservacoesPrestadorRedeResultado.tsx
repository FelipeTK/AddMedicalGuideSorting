import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { toast } from "sonner";
import { ArrowLeft, Search, Trash2 } from "lucide-react";
import { useObservacoesPrestadorRede } from "./ObservacoesPrestadorRedeContext";
import {
  aplicarCriterioBusca,
  codigoSequencialDoVinculo,
  dataFimGuiaMedicoExibicao,
  dataFimPrestadorExibicao,
  dataInicioGuiaMedicoExibicao,
  dataInicioPrestadorExibicao,
  formatarDataPtBr,
  observacaoGuiaMedicoNaGrade,
  textoBuscaObservacaoPrestador,
  textoObservacaoPrestadorDoVinculo,
  textoPrestadorNaGrade,
  tituloContextoPrestadorNaGrade,
  type BuscaPrestadorRedeCriterio,
  type VinculoObservacao,
} from "./observacoesPrestadorRedeShared";

const criterioPadrao: BuscaPrestadorRedeCriterio = {
  filtrarPor: "nenhum",
  modoFiltroRede: "todos",
  redeFiltroId: null,
  modoFiltroPrestador: "todos",
  prestadorFiltroId: null,
  filtroEnderecoPrestador: "todos",
};

export function ObservacoesPrestadorRedeResultado() {
  const navigate = useNavigate();
  const location = useLocation();
  const { vinculos, setVinculos, registrarHistorico } = useObservacoesPrestadorRede();

  const criterioBusca = (location.state as { criterio?: BuscaPrestadorRedeCriterio } | null)?.criterio ?? criterioPadrao;

  const baseLista = useMemo(
    () => aplicarCriterioBusca(vinculos, criterioBusca),
    [vinculos, criterioBusca]
  );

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

    return baseLista.filter((item) => {
      const prestadorTexto =
        item.prestadorCodigoExibicao === "Todos"
          ? "todos"
          : `${item.prestadorCodigoExibicao} ${item.prestadorNomeExibicao}`.toLowerCase();

      if (idQ && !item.id.toLowerCase().includes(idQ)) return false;
      if (redeQ && !item.redeNome.toLowerCase().includes(redeQ)) return false;
      if (prestQ && !prestadorTexto.includes(prestQ)) return false;
      if (
        descQ &&
        !`${item.observacaoTitulo} ${item.observacaoDescricao} ${item.tituloGuiaMedico ?? ""} ${textoBuscaObservacaoPrestador(item)}`
          .toLowerCase()
          .includes(descQ)
      )
        return false;
      if (endQ && !item.endereco.toLowerCase().includes(endQ)) return false;
      return true;
    });
  }, [baseLista, filtroId, filtroRede, filtroPrestador, filtroDescricao, filtroEndereco]);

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

  const resumoCriterio = () => {
    if (criterioBusca.filtrarPor === "nenhum") return "Sem filtro na busca principal.";
    if (criterioBusca.filtrarPor === "rede") {
      if (criterioBusca.modoFiltroRede === "todos") return "Rede: todas.";
      return `Rede específica (id: ${criterioBusca.redeFiltroId ?? "—"}).`;
    }
    if (criterioBusca.modoFiltroPrestador === "todos") return "Prestador: todos.";
    const end =
      criterioBusca.filtroEnderecoPrestador === "todos"
        ? "todos os endereços"
        : criterioBusca.filtroEnderecoPrestador;
    return `Prestador (id: ${criterioBusca.prestadorFiltroId ?? "—"}), endereço: ${end}.`;
  };

  return (
    <div className="p-6">
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="text-gray-700">Vinculação de Observações de Prestador x Rede x Endereço</span> &gt;{" "}
        <span className="font-semibold text-black">Resultado da busca</span>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <h1 className="text-2xl font-bold text-[#008B8B]">Resultado da busca</h1>
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/observacoes-prestador-rede")}
          className="h-9 text-sm shrink-0"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar aos filtros
        </Button>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-4 text-sm text-blue-900">
        <strong>Critérios aplicados na busca:</strong> {resumoCriterio()}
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
            <label className="text-xs font-medium text-gray-600 block mb-1">Título, GM ou observação prestador</label>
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
            {listaExibida.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-4 py-8 text-center text-gray-500">
                  Nenhum registro encontrado com os filtros atuais.
                </td>
              </tr>
            ) : (
              listaExibida.map((vinculo, index) => (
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
                  <td
                    className="px-3 py-2 border-r border-gray-200 max-w-[160px] truncate"
                    title={vinculo.endereco}
                  >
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
    </div>
  );
}
