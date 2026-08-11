import React from "react";

import { CaptureUpdateAction } from "@excalidraw/element";
import type { NonDeletedExcalidrawElement } from "@excalidraw/element/types";

import { getDefaultAppState } from "../appState";
import { serializeAsJSON } from "../data/json";
import { restoreElements } from "../data/restore";
import { Excalidraw } from "../index";
import {
  createKnowledgeNodeCustomData,
  type ExcalidrawKnowledgeNodeElement,
  isKnowledgeNodeElement,
} from "../knowledgeNode";

import { API } from "./helpers/api";
import { Pointer } from "./helpers/ui";
import { act, fireEvent, render, screen } from "./test-utils";

const { h } = window;
const mouse = new Pointer("mouse");

const createKnowledgeNodeForTest = (
  content = "",
): ExcalidrawKnowledgeNodeElement => ({
  ...API.createElement<"rectangle">({
    type: "rectangle",
    x: 100,
    y: 100,
    width: 180,
    height: 100,
  }),
  type: "rectangle",
  customData: {
    ...createKnowledgeNodeCustomData(),
    knowledgeNode: {
      version: 1,
      content,
    },
  },
});

describe("knowledge node", () => {
  beforeEach(async () => {
    await render(<Excalidraw handleKeyboardGlobally={true} />);
  });

  const seedKnowledgeNode = () => {
    const node = createKnowledgeNodeForTest();

    act(() => {
      h.app.updateScene({
        elements: [node],
        captureUpdate: CaptureUpdateAction.IMMEDIATELY,
      });
    });

    return node;
  };

  it("exposes a toolbar button and creates a semantic rectangle", () => {
    expect(screen.getByTestId("toolbar-knowledgeNode")).toBeVisible();

    act(() => {
      h.app.setActiveTool({ type: "knowledgeNode" });
    });
    mouse.downAt(100, 100);
    mouse.moveTo(260, 200);
    mouse.upAt(260, 200);

    const node = h.elements.find(isKnowledgeNodeElement);
    expect(node).toMatchObject({
      type: "rectangle",
      id: expect.any(String),
      customData: {
        knowledgeNode: {
          version: 1,
          content: "",
        },
      },
    });
  });

  it("opens, edits, and closes the explanation panel", () => {
    const node = seedKnowledgeNode();

    mouse.doubleClickOn(node);

    const explanation = screen.getByLabelText("Explanation");
    expect(explanation).toHaveFocus();
    fireEvent.pointerDown(explanation);
    fireEvent.input(explanation, {
      target: {
        value: "React is a framework for building user interfaces.",
      },
    });

    const updatedNode = h.elements.find((element) => element.id === node.id);
    expect(updatedNode?.customData?.knowledgeNode.content).toBe(
      "React is a framework for building user interfaces.",
    );

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByLabelText("Explanation")).toBeNull();
  });

  it("opens the selected knowledge node explanation with P", () => {
    const node = seedKnowledgeNode();
    API.setSelectedElements([node as NonDeletedExcalidrawElement]);

    fireEvent.keyDown(document, { key: "p", code: "KeyP" });

    expect(screen.getByLabelText("Explanation")).toHaveFocus();
  });

  it("preserves the original P tool shortcut without a selected knowledge node", () => {
    fireEvent.keyDown(document, { key: "p", code: "KeyP" });

    expect(h.state.activeTool.type).toBe("freedraw");
  });

  it("preserves the explanation through JSON serialization and restore", () => {
    const node = createKnowledgeNodeForTest("Persisted explanation");

    const serialized = serializeAsJSON(
      [node],
      getDefaultAppState(),
      {},
      "local",
    );
    const restored = restoreElements(JSON.parse(serialized).elements, null);

    expect(restored[0]?.customData?.knowledgeNode).toEqual({
      version: 1,
      content: "Persisted explanation",
    });
  });
});
