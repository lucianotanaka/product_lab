import React from "react";
import { useTranslation } from "react-i18next";

export type TabStatus = "empty" | "partial" | "complete";

const SC: Record<string, string> = {
  identified: "#7899b0",
  under_investigation: "#00d4ff",
  validated: "#00ff88",
  paused: "#ff9900",
  discarded: "#ff4466",
  forwarded_to_roadmap: "#c084fc",
  triage: "#8b5cf6",
  discover: "#00d4ff",
  evaluate: "#f59e0b",
  decide: "#00ff88",
  active: "#00d4ff",
  on_hold: "#ff9900",
  closed: "#7899b0",
  discovery_required: "#00d4ff",
  ready_for_evaluation: "#00ff88",
  more_information_required: "#f59e0b",
  hold: "#ff9900",
  merge: "#8b5cf6",
  do_not_pursue: "#ff4466",
  unvalidated: "#7899b0",
  in_progress: "#00d4ff",
  invalidated: "#ff4466",
  planned: "#7899b0",
  completed: "#00ff88",
  cancelled: "#ff4466",
  idea: "#7899b0",
  under_evaluation: "#00d4ff",
  selected: "#00ff88",
  proposed: "#7899b0",
  accepted: "#00ff88",
  deprecated: "#ff9900",
  superseded: "#c084fc",
  primary: "#00d4ff",
};

export const sClr = (s: string) => SC[s] ?? "#7899b0";

export function statusColor(s: string) {
  return (
    {
      identified: "#7899b0",
      under_investigation: "#00d4ff",
      validated: "#00ff88",
      paused: "#ff9900",
      discarded: "#ff4466",
      forwarded_to_roadmap: "#c084fc",
      active: "#00d4ff",
      on_hold: "#ff9900",
      closed: "#7899b0",
      triage: "#8b5cf6",
      discover: "#00d4ff",
      evaluate: "#f59e0b",
      decide: "#00ff88",
    }[s] ?? "#7899b0"
  );
}

export function Badge({ v }: { v: string }) {
  const c = sClr(v);
  return (
    <span
      style={{
        fontSize: 9,
        letterSpacing: 1,
        padding: "2px 7px",
        borderRadius: 2,
        border: `1px solid ${c}55`,
        color: c,
        background: `${c}12`,
      }}
    >
      {v.toUpperCase().replace(/_/g, " ")}
    </span>
  );
}

export function InfoHint({
  text,
  title,
}: {
  text: string;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title || text}
      style={{
        width: 14,
        height: 14,
        borderRadius: "50%",
        border: "1px solid rgba(0,212,255,0.35)",
        background: "rgba(0,212,255,0.08)",
        color: "#00d4ff",
        fontSize: 8,
        fontWeight: 700,
        cursor: "help",
        lineHeight: "12px",
        textAlign: "center",
        padding: 0,
        marginLeft: 6,
        verticalAlign: "middle",
        flexShrink: 0,
      }}
    >
      ?
    </button>
  );
}

export function Fld({
  lbl,
  children,
  help,
  info,
}: {
  lbl: string;
  children: React.ReactNode;
  help?: string;
  info?: string;
}) {
  return (
    <div className="mod-field">
      <label
        className="mod-field__label"
        style={{ display: "flex", alignItems: "center" }}
      >
        {lbl}
        {info && <InfoHint text={info} />}
      </label>
      {help && (
        <div style={{ fontSize: 10, color: "#7899b0", margin: "-2px 0 6px" }}>
          {help}
        </div>
      )}
      {children}
    </div>
  );
}

export function FldView({ lbl, val }: { lbl: string; val?: string }) {
  return (
    <div
      style={{
        borderBottom: "1px solid #0d2535",
        paddingBottom: 8,
        marginBottom: 8,
      }}
    >
      <div
        style={{
          fontSize: 9,
          color: "#7899b0",
          letterSpacing: 1,
          marginBottom: 3,
        }}
      >
        {lbl}
      </div>
      <div style={{ fontSize: 12, color: val ? "#c8dce8" : "#334455" }}>
        {val || "—"}
      </div>
    </div>
  );
}

export function StageSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section
      style={{
        border: "1px solid rgba(0,212,255,0.12)",
        background: "rgba(0,212,255,0.02)",
        padding: 16,
        borderRadius: 3,
      }}
    >
      <div style={{ marginBottom: 14 }}>
        <div
          style={{
            fontSize: 10,
            color: "#00d4ff",
            letterSpacing: 2,
            marginBottom: 4,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 11, color: "#7899b0", lineHeight: 1.5 }}>
          {subtitle}
        </div>
      </div>
      {children}
    </section>
  );
}

export function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div
      style={{
        border: "1px solid rgba(0,212,255,0.12)",
        padding: "10px 12px",
        background: "rgba(0,212,255,0.03)",
      }}
    >
      <div
        style={{
          fontSize: 9,
          color: "#7899b0",
          letterSpacing: 1,
          marginBottom: 4,
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: 11, color: tone || "#c8dce8" }}>{value}</div>
    </div>
  );
}

export function MiniSummaryCard({
  title,
  value,
  subtitle,
  active = false,
  clickable = false,
  onClick,
}: {
  title: string;
  value: string;
  subtitle?: string;
  active?: boolean;
  clickable?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        border: `1px solid ${
          active ? "rgba(0,212,255,0.34)" : "rgba(0,212,255,0.12)"
        }`,
        background: active ? "rgba(0,212,255,0.08)" : "rgba(0,212,255,0.02)",
        padding: "10px 12px",
        borderRadius: 3,
        textAlign: "left",
        width: "100%",
        cursor: clickable ? "pointer" : "default",
        transition: "all 0.15s ease",
        boxShadow: active ? "inset 0 0 0 1px rgba(0,212,255,0.08)" : "none",
      }}
    >
      <div
        style={{
          fontSize: 9,
          color: active ? "#9fdfff" : "#7899b0",
          letterSpacing: 1,
          marginBottom: 4,
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontSize: 16,
          color: "#e0f0ff",
          fontWeight: 700,
          marginBottom: subtitle ? 4 : 0,
        }}
      >
        {value}
      </div>
      {subtitle && (
        <div
          style={{
            fontSize: 10,
            color: active ? "#a7bed0" : "#7899b0",
            lineHeight: 1.4,
          }}
        >
          {subtitle}
        </div>
      )}
    </button>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <div style={{ fontSize: 11, color: "#556677", padding: "8px 0" }}>{message}</div>;
}

export function ItemNavigator({
  currentIndex,
  total,
  canPrev,
  canNext,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
}: {
  currentIndex: number;
  total: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <button
        type="button"
        className="btn-icon"
        style={{ fontSize: 8, padding: "3px 8px" }}
        disabled={!canPrev}
        onClick={onPrev}
      >
        {prevLabel}
      </button>
      <span
        style={{ fontSize: 9, color: "#7899b0", minWidth: 42, textAlign: "center" }}
      >
        {total > 0 ? `${currentIndex + 1}/${total}` : "0/0"}
      </span>
      <button
        type="button"
        className="btn-icon"
        style={{ fontSize: 8, padding: "3px 8px" }}
        disabled={!canNext}
        onClick={onNext}
      >
        {nextLabel}
      </button>
    </div>
  );
}

export function TextAreaField({
  label,
  value,
  onChange,
  minHeight,
  disabled,
  info,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  minHeight?: number;
  disabled?: boolean;
  info?: string;
}) {
  return (
    <div className="mod-field">
      <label
        className="mod-field__label"
        style={{ display: "flex", alignItems: "center" }}
      >
        {label}
        {info && <InfoHint text={info} />}
      </label>
      <textarea
        className="mod-textarea"
        style={{ minHeight: minHeight ?? 72 }}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function LinkedModuleCard({
  title,
  description,
  countLabel,
  countValue,
  actionLabel,
  onClick,
}: {
  title: string;
  description: string;
  countLabel: string;
  countValue: string;
  actionLabel: string;
  onClick: () => void;
}) {
  return (
    <div
      style={{
        border: "1px solid rgba(0,212,255,0.12)",
        background: "rgba(0,212,255,0.02)",
        padding: "12px 14px",
        borderRadius: 3,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: 16,
          alignItems: "flex-start",
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 10,
              color: "#00d4ff",
              letterSpacing: 1,
              marginBottom: 6,
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 11,
              color: "#7899b0",
              lineHeight: 1.5,
              marginBottom: 8,
            }}
          >
            {description}
          </div>
          <div style={{ fontSize: 10, color: "#c8dce8" }}>
            {countLabel}: <strong>{countValue}</strong>
          </div>
        </div>
        <button
          className="btn-icon"
          style={{ fontSize: 9, padding: "6px 10px", whiteSpace: "nowrap" }}
          onClick={onClick}
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
}

export function DataList({
  items = [],
  emptyMessage,
  onEdit,
  onDelete,
  onView,
  activeItemId,
  activeLabel,
  showOnlyActiveItem = false,
  paginationLabel,
  maxVisibleItems,
  hideStatusBadge = false,
}: {
  items?: Array<{
    id: string;
    title?: string;
    name?: string;
    metric_name?: string;
    metric?: string;
    idea?: string;
    insight?: string;
    description?: string;
    summary?: string;
    content?: string;
    hypothesis?: string;
    status?: string;
  }>;
  emptyMessage: string;
  onEdit?: (item: any) => void;
  onDelete?: (item: any) => void;
  onView?: (item: any) => void;
  activeItemId?: string | null;
  activeLabel?: string;
  showOnlyActiveItem?: boolean;
  paginationLabel?: string;
  maxVisibleItems?: number;
  hideStatusBadge?: boolean;
}) {
  if (!items.length) return <EmptyState message={emptyMessage} />;

  const visibleItems =
    showOnlyActiveItem && activeItemId
      ? items.filter((item) => item.id === activeItemId)
      : typeof maxVisibleItems === "number"
      ? items.slice(0, maxVisibleItems)
      : items;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {visibleItems.map((item, idx) => {
        const heading =
          item.title ||
          item.name ||
          item.metric_name ||
          item.metric ||
          item.idea ||
          item.insight ||
          `ITEM ${idx + 1}`;
        const body =
          item.summary || item.description || item.content || item.hypothesis || "—";
        const isActive = !!activeItemId && item.id === activeItemId;

        return (
          <div
            key={item.id || `${heading}-${idx}`}
            onClick={() => onView?.(item)}
            style={{
              border: isActive
                ? "1px solid rgba(0,212,255,0.45)"
                : "1px solid rgba(0,212,255,0.10)",
              background: isActive
                ? "rgba(0,212,255,0.08)"
                : "rgba(0,212,255,0.015)",
              padding: "10px 12px",
              borderRadius: 3,
              boxShadow: isActive ? "inset 0 0 0 1px rgba(0,212,255,0.10)" : "none",
              cursor: onView ? "pointer" : "default",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "flex-start",
                marginBottom: 4,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div style={{ fontSize: 11, color: "#c8dce8", fontWeight: 700 }}>
                  {heading}
                </div>
                {isActive && (
                  <div style={{ fontSize: 8, letterSpacing: 1.2, color: "#00d4ff" }}>
                    {activeLabel || "ACTIVE ITEM"}
                    {paginationLabel ? ` · ${paginationLabel}` : ""}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {item.status && !hideStatusBadge && (
                  <span
                    style={{
                      fontSize: 8,
                      letterSpacing: 1,
                      padding: "2px 6px",
                      border: "1px solid rgba(0,212,255,0.2)",
                      color: "#7899b0",
                    }}
                  >
                    {item.status.toUpperCase()}
                  </span>
                )}
                {onEdit && (
                  <button
                    className="btn-icon"
                    style={{ fontSize: 8, padding: "3px 6px" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(item);
                    }}
                  >
                    {activeLabel?.includes("ACTIVE") ? "EDITING" : "EDIT"}
                  </button>
                )}
                {onDelete && (
                  <button
                    className="btn-icon"
                    style={{
                      fontSize: 8,
                      padding: "3px 6px",
                      color: "#ff7788",
                      borderColor: "rgba(255,119,136,0.35)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item);
                    }}
                  >
                    DEL
                  </button>
                )}
              </div>
            </div>
            <div
              style={{
                fontSize: 11,
                color: isActive ? "#9fcfe4" : "#7899b0",
                lineHeight: 1.5,
              }}
            >
              {body}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ResearchAnswersPanel({
  title,
  answers,
  loading,
  onChangeAnswer,
  onChangeStatus,
  onDelete,
}: {
  title: string;
  answers: Array<{
    id: string;
    question_id?: string | null;
    custom_question?: string | null;
    answer?: string | null;
    status: string;
    question_text?: string | null;
    hint?: string | null;
  }>;
  loading: boolean;
  onChangeAnswer: (answerId: string, value: string) => void;
  onChangeStatus: (answerId: string, value: string) => void;
  onDelete: (answerId: string) => void;
}) {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div style={{ fontSize: 10, color: "#7899b0", padding: "8px 0" }}>
        {t("discovery.research_loading_session")}
      </div>
    );
  }

  if (!answers.length) {
    return <EmptyState message={t("discovery.research_no_guided_questions")} />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontSize: 9, color: "#00d4ff", letterSpacing: 1 }}>{title}</div>
      {answers.map((answer, index) => (
        <div
          key={answer.id}
          style={{
            border: "1px solid rgba(0,212,255,0.12)",
            background: "rgba(0,212,255,0.02)",
            borderRadius: 3,
            padding: "10px 12px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 8,
              marginBottom: 6,
            }}
          >
            <div style={{ fontSize: 10, color: "#c8dce8", fontWeight: 700 }}>
              {(index + 1).toString().padStart(2, "0")}.{" "}
              {answer.question_text || answer.custom_question || "Question"}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <select
                className="mod-select"
                style={{ minWidth: 120, padding: "4px 8px", fontSize: 9 }}
                value={answer.status || "pending"}
                onChange={(e) => onChangeStatus(answer.id, e.target.value)}
              >
                <option value="pending">{t("discovery.research_answer_status_pending")}</option>
                <option value="answered">{t("discovery.research_answer_status_answered")}</option>
                <option value="skipped">{t("discovery.research_answer_status_skipped")}</option>
                <option value="na">{t("discovery.research_answer_status_na")}</option>
              </select>
              {!answer.question_id && (
                <button
                  type="button"
                  className="btn-icon"
                  style={{
                    fontSize: 8,
                    padding: "3px 6px",
                    color: "#ff7788",
                    borderColor: "rgba(255,119,136,0.35)",
                  }}
                  onClick={() => onDelete(answer.id)}
                >
                  DEL
                </button>
              )}
            </div>
          </div>
          {answer.hint && (
            <div style={{ fontSize: 10, color: "#7899b0", lineHeight: 1.5, marginBottom: 6 }}>
              {answer.hint}
            </div>
          )}
          <textarea
            className="mod-textarea"
            style={{ minHeight: 72 }}
            value={answer.answer || ""}
            onChange={(e) => onChangeAnswer(answer.id, e.target.value)}
            placeholder={t("discovery.research_answer_placeholder")}
          />
        </div>
      ))}
    </div>
  );
}
