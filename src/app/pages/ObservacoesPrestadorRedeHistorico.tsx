import { useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useObservacoesPrestadorRede } from "./ObservacoesPrestadorRedeContext";
import { formatarDataHora } from "./observacoesPrestadorRedeShared";

export function ObservacoesPrestadorRedeHistorico() {
  const navigate = useNavigate();
  const { historico } = useObservacoesPrestadorRede();

  return (
    <div className="p-6">
      <div className="mb-4 text-sm text-gray-600">
        TOP Saúde V12 &gt; Gestão Prestador &gt; Regras do Guia Médico &gt;{" "}
        <span className="text-gray-700">Vinculação de Observações de Prestador x Rede x Endereço</span> &gt;{" "}
        <span className="font-semibold text-black">Histórico e auditoria</span>
      </div>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-[#008B8B]">Histórico de alterações e auditoria</h1>
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/observacoes-prestador-rede")}
          className="h-9 text-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Registro de todas as inclusões, exclusões e demais alterações realizadas nos vínculos de observação.
      </p>

      <div className="border border-gray-300 bg-white overflow-hidden">
        {historico.length === 0 ? (
          <div className="px-4 py-12 text-center text-gray-500">Nenhuma alteração registrada até o momento.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#008B8B] text-white">
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Data/Hora</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Usuário</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Prestador</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Observação</th>
                <th className="px-4 py-2 text-left font-semibold border-r border-gray-400">Rede</th>
                <th className="px-4 py-2 text-left font-semibold">Ação</th>
              </tr>
            </thead>
            <tbody>
              {historico.map((registro, index) => (
                <tr key={registro.id} className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}>
                  <td className="px-4 py-2 border-r border-gray-200">{formatarDataHora(registro.dataHora)}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.usuario}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.prestador}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.observacao}</td>
                  <td className="px-4 py-2 border-r border-gray-200">{registro.rede}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        registro.acao.includes("Inclusão")
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {registro.acao}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
