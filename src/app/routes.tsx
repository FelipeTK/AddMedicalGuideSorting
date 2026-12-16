import { createBrowserRouter, redirect } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { OrdenacaoGuiaMedico } from "./pages/OrdenacaoGuiaMedico";
import { DefinicaoRaioGuiaMedico } from "./pages/DefinicaoRaioGuiaMedico";
import { EspecialidadeGuiaMedico } from "./pages/EspecialidadeGuiaMedico";
import { EspecialidadePrestador } from "./pages/EspecialidadePrestador";
import { VinculacaoEspecialidade } from "./pages/VinculacaoEspecialidade";
import { TipoAtendimentoEspecialidade } from "./pages/TipoAtendimentoEspecialidade";
import { ObservacoesPrestadores } from "./pages/ObservacoesPrestadores";
import { ObservacoesPrestadorRedeLayout } from "./pages/ObservacoesPrestadorRedeLayout";
import { ObservacoesPrestadorRede } from "./pages/ObservacoesPrestadorRede";
import { EspecialidadesSemVinculo } from "./pages/EspecialidadesSemVinculo";
import { TituloObservacaoGuiaMedico } from "./pages/TituloObservacaoGuiaMedico";
import { TipoEstabelecimento } from "./pages/TipoEstabelecimento";
import { GeracaoPdf } from "./pages/GeracaoPdf";
import { TipoPrestadorTipoBusca } from "./pages/TipoPrestadorTipoBusca";
import { ExcecaoPrestadores } from "./pages/ExcecaoPrestadores";
import { ListaPrestadores } from "./pages/ListaPrestadores";
import { VinculoTipoPrestadorEstabTipoCobertura } from "./pages/VinculoTipoPrestadorEstabTipoCobertura";
import { VinculoTipoEstabGrupoServico } from "./pages/VinculoTipoEstabGrupoServico";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "ordenacao-guia-medico", Component: OrdenacaoGuiaMedico },
      { path: "definicao-raio-guia-medico", Component: DefinicaoRaioGuiaMedico },
      { path: "tipo-estabelecimento", Component: TipoEstabelecimento },
      { path: "especialidade-guia-medico", Component: EspecialidadeGuiaMedico },
      { path: "especialidade-prestador", Component: EspecialidadePrestador },
      { path: "vinculacao-especialidade", Component: VinculacaoEspecialidade },
      { path: "tipo-atendimento-especialidade", Component: TipoAtendimentoEspecialidade },
      { path: "observacoes-prestadores", Component: ObservacoesPrestadores },
      { path: "titulo-observacao-guia-medico", Component: TituloObservacaoGuiaMedico },
      {
        path: "observacoes-prestador-rede",
        Component: ObservacoesPrestadorRedeLayout,
        children: [{ index: true, Component: ObservacoesPrestadorRede }],
      },
      { path: "especialidades-sem-vinculo", Component: EspecialidadesSemVinculo },
      { path: "geracao-pdf", Component: GeracaoPdf },
      { path: "tipo-prestador-tipo-busca", Component: TipoPrestadorTipoBusca },
      { path: "excecao-prestadores", Component: ExcecaoPrestadores },
      { path: "lista-prestadores", Component: ListaPrestadores },
      {
        path: "vinculo-tipo-prestador-estab-tipo-cobertura",
        Component: VinculoTipoPrestadorEstabTipoCobertura,
      },
      {
        path: "vinculo-tipo-estab-grupo-servico",
        Component: VinculoTipoEstabGrupoServico,
      },
      { path: "*", loader: () => redirect("/") },
    ],
  },
]);
