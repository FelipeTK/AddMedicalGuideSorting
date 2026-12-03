import { useState } from "react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ExcelImportButton } from "../components/ExcelImportButton";

export function CessaoDeRede() {
  const [codigo, setCodigo] = useState("");
  const [descricao, setDescricao] = useState("");

  return (
    <div className="p-6">
      <div className="bg-white border border-gray-300 rounded">
        {/* Título */}
        <div className="bg-gray-100 border-b border-gray-300 px-4 py-2 flex items-center justify-between">
          <h2 className="text-base font-medium">Cessão de Rede</h2>
          <ExcelImportButton contexto="Cessão de Rede" />
        </div>

        {/* Conteúdo */}
        <div className="p-6">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-4">
              <label className="w-32 text-right text-sm">Código:</label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="w-48 h-8 border-gray-300"
                />
                <Button variant="outline" size="sm" className="h-8 bg-[#008B8B] text-white hover:bg-[#007373] border-[#008B8B]">
                  Nova Regra
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <label className="w-32 text-right text-sm">Descrição:</label>
              <Input
                type="text"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="flex-1 h-8 border-gray-300"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-300 px-4 py-2 flex justify-end">
          <span className="text-xs text-gray-600">
            Tempo de execução da página: 0s
          </span>
        </div>
      </div>
    </div>
  );
}
