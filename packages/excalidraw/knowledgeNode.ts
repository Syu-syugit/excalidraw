import type {
  ExcalidrawElement,
  ExcalidrawRectangleElement,
} from "@excalidraw/element/types";

export const KNOWLEDGE_NODE_DATA_VERSION = 1 as const;

export type KnowledgeNodeData = Readonly<{
  version: typeof KNOWLEDGE_NODE_DATA_VERSION;
  content: string;
}>;

export type ExcalidrawKnowledgeNodeElement = ExcalidrawRectangleElement & {
  customData: Record<string, any> & {
    knowledgeNode: KnowledgeNodeData;
  };
};

export const createKnowledgeNodeCustomData = (
  customData?: ExcalidrawElement["customData"],
): ExcalidrawKnowledgeNodeElement["customData"] => ({
  ...customData,
  knowledgeNode: {
    version: KNOWLEDGE_NODE_DATA_VERSION,
    content: "",
  },
});

export const isKnowledgeNodeElement = (
  element: ExcalidrawElement | null | undefined,
): element is ExcalidrawKnowledgeNodeElement =>
  element?.type === "rectangle" &&
  element.customData?.knowledgeNode?.version === KNOWLEDGE_NODE_DATA_VERSION &&
  typeof element.customData.knowledgeNode.content === "string";
