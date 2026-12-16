export function renderSceneCaption(subtitle, copy, art, scene, text, data) {
  const caption = scene.inlineCaption ? '' : (scene.caption ?? scene.instruction)(text, data);
  const slot = copy.querySelector('[data-caption-slot]');
  const parent = slot ?? (scene.layout === 'classroom' ? copy : art);
  if (subtitle.parentElement !== parent) parent.append(subtitle);
  subtitle.hidden = !caption;
  if (subtitle.textContent !== caption) subtitle.textContent = caption;
}
