import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { HistoricoAlteracao, VinculoObservacao } from "./observacoesPrestadorRedeShared";
import { VINCULOS_INICIAIS } from "./observacoesPrestadorRedeShared";

type ObservacoesPrestadorRedeContextValue = {
  vinculos: VinculoObservacao[];
  setVinculos: Dispatch<SetStateAction<VinculoObservacao[]>>;
  historico: HistoricoAlteracao[];
  registrarHistorico: (prestador: string, observacao: string, rede: string, acao: string) => void;
};

const ObservacoesPrestadorRedeContext = createContext<ObservacoesPrestadorRedeContextValue | null>(null);

export function ObservacoesPrestadorRedeProvider({ children }: { children: ReactNode }) {
  const [vinculos, setVinculos] = useState<VinculoObservacao[]>(VINCULOS_INICIAIS);
  const [historico, setHistorico] = useState<HistoricoAlteracao[]>([]);

  const registrarHistorico = useCallback(
    (prestador: string, observacao: string, rede: string, acao: string) => {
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
    },
    []
  );

  const value = useMemo(
    () => ({
      vinculos,
      setVinculos,
      historico,
      registrarHistorico,
    }),
    [vinculos, historico, registrarHistorico]
  );

  return (
    <ObservacoesPrestadorRedeContext.Provider value={value}>{children}</ObservacoesPrestadorRedeContext.Provider>
  );
}

export function useObservacoesPrestadorRede() {
  const ctx = useContext(ObservacoesPrestadorRedeContext);
  if (!ctx) {
    throw new Error("useObservacoesPrestadorRede deve ser usado dentro de ObservacoesPrestadorRedeProvider");
  }
  return ctx;
}
