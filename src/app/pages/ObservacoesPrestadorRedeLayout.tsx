import { Outlet } from "react-router";
import { ObservacoesPrestadorRedeProvider } from "./ObservacoesPrestadorRedeContext";

export function ObservacoesPrestadorRedeLayout() {
  return (
    <ObservacoesPrestadorRedeProvider>
      <Outlet />
    </ObservacoesPrestadorRedeProvider>
  );
}
