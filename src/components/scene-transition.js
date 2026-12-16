export function createSceneTransition(stage) {
  let animation;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  return () => {
    animation?.cancel();
    if (!preference.matches) {
      animation = stage.animate([{ opacity: 0.65 }, { opacity: 1 }], {
        duration: 200, easing: 'ease-out',
      });
    }
  };
}
