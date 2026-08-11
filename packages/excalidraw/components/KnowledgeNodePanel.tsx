import { useLayoutEffect, useRef, useState } from "react";

import { t } from "../i18n";

import { CloseIcon } from "./icons";
import { Island } from "./Island";

import "./KnowledgeNodePanel.scss";

type KnowledgeNodePanelProps = {
  title: string;
  content: string;
  onContentChange: (content: string, capture: boolean) => void;
  onClose: () => void;
};

type Position = { x: number; y: number };

export const KnowledgeNodePanel = ({
  title,
  content,
  onContentChange,
  onClose,
}: KnowledgeNodePanelProps) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    pointerX: number;
    pointerY: number;
    position: Position;
  } | null>(null);
  const isEditingRef = useRef(false);
  const [position, setPosition] = useState<Position>({ x: 16, y: 72 });
  const [isPositioned, setIsPositioned] = useState(false);

  const clampPosition = (nextPosition: Position): Position => {
    const panel = panelRef.current;
    const container = panel?.offsetParent as HTMLElement | null;
    if (!panel || !container) {
      return nextPosition;
    }

    return {
      x: Math.min(
        Math.max(8, nextPosition.x),
        Math.max(8, container.clientWidth - panel.offsetWidth - 8),
      ),
      y: Math.min(
        Math.max(8, nextPosition.y),
        Math.max(8, container.clientHeight - panel.offsetHeight - 8),
      ),
    };
  };

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const container = panel?.offsetParent as HTMLElement | null;
    if (!panel || !container) {
      setIsPositioned(true);
      textareaRef.current?.focus();
      return;
    }

    setPosition(
      clampPosition({
        x: container.clientWidth - panel.offsetWidth - 16,
        y: 72,
      }),
    );
    setIsPositioned(true);
    textareaRef.current?.focus();
  }, []);

  const handleHeaderPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (event.button !== 0) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      pointerId: event.pointerId,
      pointerX: event.clientX,
      pointerY: event.clientY,
      position,
    };
    event.preventDefault();
  };

  const handleHeaderPointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const dragState = dragStateRef.current;
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    setPosition(
      clampPosition({
        x: dragState.position.x + event.clientX - dragState.pointerX,
        y: dragState.position.y + event.clientY - dragState.pointerY,
      }),
    );
  };

  const handleHeaderPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === event.pointerId) {
      dragStateRef.current = null;
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <Island
      ref={panelRef}
      className="knowledge-node-panel"
      padding={0}
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        visibility: isPositioned ? "visible" : "hidden",
      }}
    >
      <div
        className="knowledge-node-panel__header"
        onPointerDown={handleHeaderPointerDown}
        onPointerMove={handleHeaderPointerMove}
        onPointerUp={handleHeaderPointerUp}
        onPointerCancel={handleHeaderPointerUp}
      >
        <div className="knowledge-node-panel__heading">
          <span className="knowledge-node-panel__eyebrow">
            {t("knowledgeNode.panelTitle")}
          </span>
          <strong title={title}>{title}</strong>
        </div>
        <button
          type="button"
          className="knowledge-node-panel__close"
          aria-label={t("buttons.close")}
          title={t("buttons.close")}
          onPointerDown={(event) => event.stopPropagation()}
          onClick={onClose}
        >
          {CloseIcon}
        </button>
      </div>
      <label
        className="knowledge-node-panel__content"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        <span>{t("knowledgeNode.descriptionLabel")}</span>
        <textarea
          ref={textareaRef}
          value={content}
          placeholder={t("knowledgeNode.descriptionPlaceholder")}
          aria-label={t("knowledgeNode.descriptionLabel")}
          onChange={(event) => {
            const capture = !isEditingRef.current;
            isEditingRef.current = true;
            onContentChange(event.target.value, capture);
          }}
          onBlur={() => {
            isEditingRef.current = false;
          }}
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === "Escape") {
              event.preventDefault();
              onClose();
            }
          }}
        />
      </label>
    </Island>
  );
};
