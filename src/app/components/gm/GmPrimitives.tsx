import type { ReactNode, ButtonHTMLAttributes } from "react";

type GmBtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "primary" | "danger";
};

export function GmBtn({ variant = "default", className = "", children, ...rest }: GmBtnProps) {
  const extra = variant === "primary" ? " gm-btn-primary" : variant === "danger" ? " gm-link-danger" : "";
  return (
    <button type="button" className={`gm-btn${extra} ${className}`.trim()} {...rest}>
      {children}
    </button>
  );
}

export function GmPage({ children }: { children: ReactNode }) {
  return <div className="gm-page">{children}</div>;
}

export function GmToolbar({
  left,
  right,
}: {
  left?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="gm-toolbar">
      {left}
      <div className="gm-toolbar-spacer" />
      {right}
    </div>
  );
}

export function GmSection({
  title,
  headerRight,
  children,
  hidden,
}: {
  title: string;
  headerRight?: ReactNode;
  children: ReactNode;
  hidden?: boolean;
}) {
  if (hidden) return null;
  return (
    <div className="gm-section">
      {headerRight ? (
        <div className="gm-section-header">
          <div className="gm-section-title">{title}</div>
          {headerRight}
        </div>
      ) : (
        <div className="gm-section-title">{title}</div>
      )}
      <div className="gm-section-body">{children}</div>
    </div>
  );
}

export function GmField({
  label,
  required,
  wide,
  children,
}: {
  label: string;
  required?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`gm-field${wide ? " gm-field-wide" : ""}`}>
      <span className="gm-field-addon">
        {label}
        {required ? <span className="gm-required"> *</span> : null}:
      </span>
      <div className="gm-field-control">{children}</div>
    </div>
  );
}

export function GmHelp({ children }: { children: ReactNode }) {
  return <small className="gm-help">{children}</small>;
}

export function GmModal({
  open,
  title,
  onClose,
  children,
  footer,
  large,
  xl,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  large?: boolean;
  xl?: boolean;
}) {
  if (!open) return null;
  const sizeClass = xl ? " gm-modal-xl" : large ? " gm-modal-lg" : "";
  return (
    <div className="gm-modal-backdrop" onClick={onClose}>
      <div
        className={`gm-modal${sizeClass}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="gm-modal-header">
          <h4 className="gm-modal-title">{title}</h4>
          <button type="button" className="gm-modal-close" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>
        <div className="gm-modal-body">{children}</div>
        {footer ? <div className="gm-modal-footer">{footer}</div> : null}
      </div>
    </div>
  );
}

export type HistoricoItem = {
  id: string;
  dataHora: string;
  usuario: string;
  campo: string;
  valorAnterior: string;
  valorAtual: string;
};

export function GmHistoricoModal({
  open,
  onClose,
  itens,
  legenda = "Até 10 registros mais recentes na auditoria.",
}: {
  open: boolean;
  onClose: () => void;
  itens: HistoricoItem[];
  legenda?: string;
}) {
  return (
    <GmModal
      open={open}
      onClose={onClose}
      title="Histórico de Alterações"
      large
      footer={<GmBtn onClick={onClose}>Fechar</GmBtn>}
    >
      <p className="gm-historico-legenda">{legenda}</p>
      {itens.length === 0 ? (
        <p className="gm-empty">Nenhuma alteração registrada até o momento.</p>
      ) : (
        <div className="gm-historico-table-wrap gm-table-wrap">
          <table className="gm-table gm-historico-table">
            <thead>
              <tr>
                <th>Data / hora</th>
                <th>Usuário</th>
                <th>Campo</th>
                <th>Valor anterior</th>
                <th>Valor atual</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((r) => (
                <tr key={r.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{r.dataHora}</td>
                  <td>{r.usuario}</td>
                  <td>
                    <strong>{r.campo}</strong>
                  </td>
                  <td>{r.valorAnterior || <span style={{ color: "#999" }}>(vazio)</span>}</td>
                  <td>{r.valorAtual || <span style={{ color: "#999" }}>(vazio)</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </GmModal>
  );
}

export function formatarDataHora(data: Date = new Date()): string {
  return data.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function lerHistorico(chave: string): HistoricoItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(chave) || "[]");
    return (raw as any[]).map((item, i) => ({
      id: String(item.id ?? i),
      dataHora:
        typeof item.dataHora === "string"
          ? item.dataHora
          : formatarDataHora(new Date(item.dataHora)),
      usuario: item.usuario || "",
      campo: item.campo || item.campoModificado || "",
      valorAnterior: item.valorAnterior ?? "",
      valorAtual: item.valorAtual ?? item.valorNovo ?? "",
    }));
  } catch {
    return [];
  }
}

export function gravarHistorico(chave: string, itens: HistoricoItem[]) {
  const atual = lerHistorico(chave);
  localStorage.setItem(chave, JSON.stringify([...itens, ...atual].slice(0, 30)));
}
