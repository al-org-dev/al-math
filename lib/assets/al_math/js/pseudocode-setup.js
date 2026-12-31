window.MathJax = {
  tex: {
    inlineMath: [
      ["$", "$"],
      ["\\(", "\\)"],
    ],
    displayMath: [
      ["$$", "$$"],
      ["\\[", "\\]"],
    ],
    processEscapes: true,
    processEnvironments: true,
  },
};

document.addEventListener("readystatechange", async () => {
  if (document.readyState === "complete") {
    const blocks = document.querySelectorAll("pre>code.language-pseudocode");
    if (!blocks.length) return;

    await window.MathJax.startup?.promise;
    blocks.forEach((elem) => {
      const texData = elem.textContent;
      const parent = elem.parentElement.parentElement;
      /* create pseudocode node */
      let pseudoCodeElement = document.createElement("pre");
      pseudoCodeElement.classList.add("pseudocode");
      const text = document.createTextNode(texData);
      pseudoCodeElement.appendChild(text);
      /* add pseudocode node and remove the original code block */
      parent.appendChild(pseudoCodeElement);
      parent.removeChild(elem.parentElement);
      /* embed the visualization in the container */
      pseudocode.renderElement(pseudoCodeElement);
    });
    // pseudocode.js calls tex2chtml after the initial typeset. Publish the
    // extra glyph rules once, keeping the page's existing math registered.
    window.MathJax.chtmlStylesheet?.();
  }
});
