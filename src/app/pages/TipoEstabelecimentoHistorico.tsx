import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";

interface HistoricoAlteracao {
  id: string;
  dataHora: string;
  usuario: string;
  tipoEstabelecimento: string;
  acao: string;
  valorAnterior: string;
  valorNovo: string;
}

export function TipoEstabelecimentoHistorico() {
  const navigate = useNavigate();
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("historico-tipo-estabelecimento") || "[]");
    setHistorico(stored);
  }, []);

  const formatarDataHora = (dataHora: string) => {
    try {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date(dataHora));
    } catch {
      return dataHora;
    }
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt; Tipo de Estabelecimento &gt;{" "}
        <span className="font-semibold text-black">Histórico de Alterações</span>
      </div>

      {/* Título e botão voltar */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">
          Histórico de Alterações — Tipo de Estabelecimento
        </h1>
        <button
          onClick={() => navigate("/tipo-estabelecimento")}
          className="flex items-center gap-2 h-9 px-4 text-sm border border-gray-400 bg-gray-100 hover:bg-gray-200 text-gray-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </button>
      </div>

      {/* Tabela */}
      <div className="bg-white border border-gray-300 overflow-hidden">
        <div className="bg-[#008B8B] text-white px-4 py-2">
          <h3 className="font-semibold text-sm">
            Registros de Alterações ({historico.length})
          </h3>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-100 border-b border-gray-300">
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Data/Hora</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Usuário</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Tipo de Estabelecimento</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Ação</th>
              <th className="px-4 py-2 text-left font-semibold border-r border-gray-300">Valor Anterior</th>
              <th className="px-4 py-2 text-left font-semibold">Valor Novo</th>
            </tr>
          </thead>
          <tbody>
            {historico.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  Nenhum registro de histórico encontrado
                </td>
              </tr>
            ) : (
              historico.map((reg, idx) => (
                <tr
                  key={reg.id}
                  className={`border-b border-gray-200 ${idx % 2 === 0 ? "bg-white" : "bg-gray-50"}`}
                >
                  <td className="px-4 py-2 border-r border-gray-200 whitespace-nowrap">
                    {formatarDataHora(reg.dataHora)}
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200">{reg.usuario}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{reg.tipoEstabelecimento}</td>
                  <td className="px-4 py-2 border-r border-gray-200">
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded ${
                        reg.acao === "Inclusão"
                          ? "bg-green-100 text-green-800"
                          : reg.acao === "Exclusão"
                          ? "bg-red-100 text-red-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {reg.acao}
                    </span>
                  </td>
                  <td className="px-4 py-2 border-r border-gray-200 text-gray-600 max-w-xs truncate">
                    {reg.valorAnterior}
                  </td>
                  <td className="px-4 py-2 text-gray-600 max-w-xs truncate">{reg.valorNovo}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
