import svgToEx from "svg-to-excalidraw";

function addConvertBtnEvents() {
  const convertBtn = document.querySelector("#convert-btn");

  convertBtn.addEventListener("click", async () => {
    const svg = document.querySelector("#svg-textarea").value;

    const { content } = await svgToEx.convert(svg);

    const jsonViewer = document.querySelector("json-viewer");
    jsonViewer.data = content;
    jsonViewer.expandAll();
  });
}

function addJsonViewerBtnEvents() {
  const jsonViewer = document.querySelector("json-viewer");

  const expandAllBtn = document.querySelector("#expand-all-btn");
  const collapseAllBtn = document.querySelector("#collapse-all-btn");
  const copyBtn = document.querySelector("#copy-btn");

  expandAllBtn.addEventListener("click", () => {
    jsonViewer.expandAll();
  });

  collapseAllBtn.addEventListener("click", () => {
    jsonViewer.collapseAll();
  });

  copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(JSON.stringify(jsonViewer.data, null, 2));
  });
}

async function main() {
  addJsonViewerBtnEvents();
  addConvertBtnEvents();
}

document.addEventListener("DOMContentLoaded", main);
