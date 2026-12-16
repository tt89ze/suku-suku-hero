import Phaser from 'phaser';
import { observeCanvasSize } from '../systems/canvas-size.js';
import { MorningArtwork } from './morning-artwork.js';
import { PeArtwork } from './pe-artwork.js';

export function startArtwork(parent, assets, overlay, readRoute) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = parent.closest('.stage');

  class OpeningArtwork extends Phaser.Scene {
    create() {
      this.morning = new MorningArtwork(this, assets, overlay, motion);
      this.pe = new PeArtwork(this, overlay);
      this.sparkles = [[0.20, 0.27], [0.84, 0.33], [0.71, 0.15], [0.23, 0.67]].map(([x, y]) => ({
        x, y, star: this.add.star(0, 0, 4, 2.3, 10, 0xfff6c3).setStrokeStyle(1.1, 0x9f7937),
      }));
      observeCanvasSize(this.game, parent);
      if (import.meta.env.DEV) {
        const reportSize = () => {
          const { width, height } = this.cameras.main;
          parent.dataset.camera = `${width} × ${height}`;
          parent.dispatchEvent(new Event('artworkresize'));
        };
        this.scale.on('resize', reportSize);
        this.events.once('shutdown', () => this.scale.off('resize', reportSize));
        reportSize();
      }
    }

    update(time) {
      const { width, height } = this.scale;
      const title = stage.dataset.scene === 'title';
      const route = readRoute();
      this.morning.update(route, time, width, height);
      this.pe.update(route, width, height, time, motion.matches);
      const bob = motion.matches ? 0 : Math.sin(time / 800);
      this.sparkles.forEach(({ x, y, star }, i) => {
        const twinkle = bob + (motion.matches ? 0 : Math.sin(time / 540 + i * 2));
        star.setVisible(['title', 'creator'].includes(stage.dataset.scene)).setPosition(width * x, height * y)
          .setScale(0.73 + twinkle * 0.21).setAlpha(0.8 + twinkle * 0.18);
      });
    }
  }

  return new Phaser.Game({
    type: Phaser.CANVAS,
    width: Math.max(1, parent.clientWidth),
    height: Math.max(1, parent.clientHeight),
    parent,
    transparent: true,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scale: { mode: Phaser.Scale.NONE, autoRound: true },
    fps: { target: 45 },
    scene: OpeningArtwork,
  });
}
