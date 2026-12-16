import { peRules as rules } from '../data/pe-rules.js';

export class PeArtwork {
  constructor(scene, overlay) {
    this.scene = scene;
    this.overlay = overlay;
  }

  update(route, width, height, time, reducedMotion) {
    const active = route?.scene.layout === 'pe';
    if (!active) {
      this.rope?.destroy();
      this.rope = undefined;
      return;
    }
    this.rope ??= this.scene.add.graphics().setDepth(12);
    const drawing = this.rope.clear();
    const { mode, visual, session } = route.data;
    if (mode === 'result' || mode === 'practiceDone') return;
    const field = this.overlay.querySelector('.pe-field');
    const phase = visual?.phase ?? (reducedMotion ? rules.ground : time % rules.cycle);
    if (mode === 'intro' && !reducedMotion) {
      const beat = phase - (rules.ground - 170);
      const lift = beat >= 0 && beat <= rules.jumpDuration ? Math.sin(beat / rules.jumpDuration * Math.PI) * 9 : 0;
      field?.style.setProperty('--pe-lift', `-${lift}cqh`);
    }
    const cue = visual?.cue ?? (Math.abs(phase - rules.ground) <= rules.tolerance);
    const x1 = width * .22;
    const x2 = width * .78;
    const y = height * (session ? .61 : .40);
    const ground = height * (session ? .77 : .56);
    const swing = Math.cos((phase - rules.ground) / rules.cycle * Math.PI * 2);
    field?.style.setProperty('--pe-turn', `${reducedMotion ? 0 : swing * 11}deg`);
    const curve = swing * (swing < 0 ? height * .22 : ground - y);
    const paint = (line, color, alpha = 1) => {
      drawing.lineStyle(line, color, alpha).beginPath().moveTo(x1, y);
      for (let point = 1; point <= 28; point++) {
        const progress = point / 28;
        drawing.lineTo(x1 + (x2 - x1) * progress, y + curve * Math.sin(Math.PI * progress));
      }
      drawing.strokePath();
    };
    paint(8, 0x713c35, swing < 0 ? .72 : 1);
    paint(4, cue ? 0xffe18b : 0xf28568);
    if (cue && session) {
      drawing.lineStyle(3, 0xfcf4ba, .93).strokeEllipse(width / 2, ground, width * .24, height * .045);
    }
  }
}
