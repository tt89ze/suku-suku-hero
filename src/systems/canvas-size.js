export function observeCanvasSize(game, parent) {
  function fit() {
    const { clientWidth: width, clientHeight: height } = parent;
    if (width && height && (game.scale.width !== width || game.scale.height !== height)) {
      game.scale.resize(width, height);
    }
  }

  const observer = new ResizeObserver(fit);
  observer.observe(parent);
  fit();
  game.events.once('destroy', () => observer.disconnect());
}
