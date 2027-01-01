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
    const cue = visual?.cue ?? false;
    const lift = visual?.lift ?? 0;
    // The rope goes from one hand to the other: over the head, down in front, under the feet, then behind.
    const angle = session ? (phase - rules.ground) / rules.cycle * Math.PI * 2 : 0;
    const height01 = Math.cos(angle);
    const behind = Boolean(session) && Math.sin(angle) > 0;
    const x1 = width * .17;
    const x2 = width * .83;
    const hands = height * (.82 + lift * .03);
    const middle = height * (.48 + .42 * height01 + lift * .03);
    // A cubic curve reaches three quarters of the way to its control points.
    const control = hands + (middle - hands) / .75;
    const spread = width * .09;
    const paint = (line, color, alpha) => {
      drawing.lineStyle(line, color, alpha).beginPath().moveTo(x1, hands);
      for (let point = 1; point <= 36; point++) {
        const t = point / 36;
        const u = 1 - t;
        drawing.lineTo(
          u * u * u * x1 + 3 * u * u * t * (x1 - spread) + 3 * u * t * t * (x2 + spread) + t * t * t * x2,
          u * u * u * hands + 3 * u * t * control + t * t * t * hands);
      }
      drawing.strokePath();
    };
    const near = behind ? .25 : 1;
    const thick = behind ? 7 : 11 + Math.max(0, height01) * 9;
    paint(thick + 5, 0x713c35, near);
    paint(thick, cue ? 0xffe18b : 0xf28568, near);
    // Wooden handles held in each hand.
    for (const x of [x1, x2]) {
      drawing.fillStyle(0x713c35, 1).fillRoundedRect(x - 14, hands - 8, 28, 58, 12);
      drawing.fillStyle(0xd99a5b, 1).fillRoundedRect(x - 9, hands - 3, 18, 48, 8);
    }
    if (cue && session) {
      drawing.lineStyle(3, 0xfcf4ba, .93).strokeEllipse(width / 2, height * .9, width * .24, height * .045);
    }
  }
}
