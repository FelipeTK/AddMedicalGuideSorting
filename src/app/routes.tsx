import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { CessaoDeRede } from "./pages/CessaoDeRede";
import { OrdenacaoGuiaMedico } from "./pages/OrdenacaoGuiaMedico";
import { DefinicaoRaioGuiaMedico } from "./pages/DefinicaoRaioGuiaMedico";
import { EspecialidadeGuiaMedico } from "./pages/EspecialidadeGuiaMedico";
import { VinculacaoEspecialidade } from "./pages/VinculacaoEspecialidade";
import { TipoAtendimentoEspecialidade } from "./pages/TipoAtendimentoEspecialidade";
import { ObservacoesPrestadores } from "./pages/ObservacoesPrestadores";
import { ObservacoesPrestadorRede } from "./pages/ObservacoesPrestadorRede";
import { EspecialidadesSemVinculo } from "./pages/EspecialidadesSemVinculo";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      {
        index: true,
        Component: Home,
      },
      {
        path: "cessao-de-rede",
        Component: CessaoDeRede,
      },
      {
        path: "ordenacao-guia-medico",
        Component: OrdenacaoGuiaMedico,
      },
      {
        path: "definicao-raio-guia-medico",
        Component: DefinicaoRaioGuiaMedico,
      },
      {
        path: "especialidade-guia-medico",
        Component: EspecialidadeGuiaMedico,
      },
      {
        path: "vinculacao-especialidade",
        Component: VinculacaoEspecialidade,
      },
      {
        path: "tipo-atendimento-especialidade",
        Component: TipoAtendimentoEspecialidade,
      },
      {
        path: "observacoes-prestadores",
        Component: ObservacoesPrestadores,
      },
      {
        path: "observacoes-prestador-rede",
        Component: ObservacoesPrestadorRede,
      },
      {
        path: "especialidades-sem-vinculo",
        Component: EspecialidadesSemVinculo,
      },
    ],
  },
]);