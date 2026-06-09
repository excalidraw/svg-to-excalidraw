import { RawElement } from "../../types";
import { getElementBoundaries } from "../utils";
import pathToPoints from "./utils/path-to-points";

const parse = (node: Element) => {
  const data = node.getAttribute("d");
  const backgroundColor = node.getAttribute("fill");
  const strokeColor = node.getAttribute("stroke");
  const strokeWidth = node.getAttribute("stroke-width");
  const strokeLineCap = node.getAttribute("stroke-linecap");
  const strokeLineJoin = node.getAttribute("stroke-linejoin");

  return {
    data: data || "",
    backgroundColor:
      (backgroundColor !== "currentColor" && backgroundColor) || "transparent",
    strokeColor: (strokeColor !== "currentColor" && strokeColor) || "#000000",
    strokeWidth: strokeWidth ? Number(strokeWidth) : undefined,
    strokeLineCap: strokeLineCap || undefined,
    strokeLineJoin: strokeLineJoin || undefined,
  };
};

export const convert = (node: Element): RawElement[] => {
  const {
    data,
    backgroundColor,
    strokeColor,
    strokeWidth,
    strokeLineCap,
    strokeLineJoin,
  } = parse(node);
  const elementsPoints = pathToPoints(data);

  return elementsPoints.map((points) => {
    const boundaries = getElementBoundaries(points);

    return {
      type: "draw",
      roughness: 0,
      strokeSharpness: "sharp",
      points,
      backgroundColor,
      strokeColor,
      strokeWidth,
      roundness: strokeLineCap === "round" ? { type: 2 } : undefined,
      ...boundaries,
    };
  });
};
