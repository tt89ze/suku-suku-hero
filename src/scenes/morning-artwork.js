import { morningLayout } from './morning-layout.js';
import { SCENE } from './navigation.js';

export class MorningArtwork {
  constructor(scene, assets, overlay, motion) {
    this.scene = scene;
    this.assets = assets;
    this.overlay = overlay;
    this.motion = motion;
    this.objects = new Map();
  }

  sprite(slot, key, x, y, size, { angle = 0, depth = 0, flip = false, origin = [.5, .5] } = {}) {
    let image = this.objects.get(slot);
    if (!image) {
      const source = this.assets.get(key);
      if (!source) return;
      if (!this.scene.textures.exists(key)) this.scene.textures.addImage(key, source);
      image = this.scene.add.image(0, 0, key).setOrigin(...origin).setDepth(depth).setFlipX(flip);
      this.objects.set(slot, image);
    }
    image.setPosition(x, y).setAngle(angle).setScale(size / image.width);
    return image;
  }

  update(route, time, width, height) {
    const familyMeal = route?.scene.layout === 'breakfast';
    const current = route?.scene.layout === 'morning' || familyMeal ? route : undefined;
    if (this.route !== current) {
      this.objects.forEach(object => object.destroy());
      this.objects.clear();
      this.route = current;
      this.sizeKey = '';
      this.mealFamily = undefined;
      if (current) {
        this.entered = time;
        this.beam = this.scene.add.graphics().setDepth(-1);
        this.signals = this.scene.add.graphics().setDepth(8);
        this.objects.set('light', this.beam);
        this.objects.set('signals', this.signals);
        delete this.overlay.dataset.clockReady;
      }
    }
    if (!current) return;

    // The breakfast table is laid out by HTML so all food remains reachable.
    if (familyMeal && !this.mealFamily?.isConnected) {
      this.mealFamily = this.overlay.closest('.stage').querySelector('.meal-family');
      this.sizeKey = '';
    }
    const sizeKey = `${width}:${height}`;
    if (this.sizeKey !== sizeKey) {
      this.layout = familyMeal ? this.mealLayout() : morningLayout(current.id, width, height);
      this.sizeKey = sizeKey;
      const { target, hero } = this.layout;
      if (target) {
        this.overlay.style.setProperty('--target-x', `${target.x}px`);
        this.overlay.style.setProperty('--target-y', `${target.y}px`);
        this.overlay.style.setProperty('--target-size', `${Math.max(64, target.size + 12)}px`);
      }
      if (hero) {
        this.overlay.style.setProperty('--bed-hero-x', `${hero.x}px`);
        this.overlay.style.setProperty('--bed-hero-y', `${hero.y}px`);
        this.overlay.style.setProperty('--bed-hero-size', `${hero.size}px`);
      }
    }

    const elapsed = this.motion.matches ? 2600 : time - this.entered;
    this.beam.clear();
    this.signals.clear();
    if (current.id === SCENE.WAKE_UP) this.bedroom(width, height, elapsed, current.data.step === 'idle');
    if (current.id === SCENE.MUM_CALLS) this.kitchen(width, elapsed, time - (current.data.spokenAt ?? this.entered));
    if (current.id === SCENE.TABLE) this.dining(elapsed, current.data.step !== 'idle');
    if (familyMeal) this.dining(elapsed, true, current.data.ui?.notice, time - (current.data.ui?.noticeAt ?? -Infinity), false);
  }

  mealLayout() {
    const room = this.overlay.parentElement.getBoundingClientRect();
    const family = this.mealFamily.getBoundingClientRect();
    const size = Math.min(family.height * 1.18, family.width * .62, 320);
    const center = family.left - room.left + family.width / 2;
    const y = family.bottom - room.top - size * .40;
    const spread = Math.min(family.width * .24, size * .47);
    return {
      table: { size: size * 2.1 },
      mum: { x: center - spread, y, size },
      dad: { x: center + spread, y, size },
    };
  }

  bedroom(width, height, elapsed, ringing) {
    const { bed, stand, target, curtain } = this.layout;
    const still = this.motion.matches;
    const sway = still ? 0 : Math.sin(elapsed / 565) * 3;
    this.sprite('left-curtain', 'curtain', curtain.left, curtain.y, curtain.size, { angle: sway });
    this.sprite('right-curtain', 'curtain', curtain.right, curtain.y, curtain.size, { angle: -sway, flip: true });
    const brightness = Math.min(elapsed / 2500, 1);
    this.beam.fillStyle(0xffdd88, .11 + .27 * brightness);
    this.beam.fillPoints([
      { x: width * .4, y: height * .15 }, { x: width * .58, y: height * .15 },
      { x: width * .94, y: height * .94 }, { x: width * .29, y: height * .94 },
    ], true);
    this.sprite('bed', 'bed', bed.x, bed.y, bed.size, { depth: 2 });
    this.sprite('stand', 'nightstand', stand.x, stand.y, stand.size, { depth: 2 });
    const shake = ringing && !still ? 8 * Math.sin(elapsed / 28) : 0;
    const clock = this.sprite('clock', 'alarm-clock', target.x, target.y, target.size, { angle: shake, depth: 3 });
    if (clock && !this.overlay.dataset.clockReady) this.overlay.dataset.clockReady = 'true';
    if (!ringing) return;
    const pulse = still ? .6 : .54 + .36 * Math.sin(elapsed / 105);
    const radius = Math.max(33, target.size * .55);
    this.signals.lineStyle(2.5, 0xfff0b0, pulse).strokeCircle(target.x, target.y, radius);
    this.signals.lineStyle(1.6, 0xad6150, .58).strokeCircle(target.x, target.y, radius + 4);
  }

  mother(x, y, height, elapsed, speechTime = Infinity) {
    const size = height * .625;
    this.sprite('mum', 'mum', x, y, size, { depth: 2 });
    const wave = speechTime < Infinity && !this.motion.matches && elapsed < 2300 ? Math.sin(elapsed / 150) * 18 - 12 : 0;
    this.sprite('mum-hand', 'mum-hand', x + size * .26, y + height * .035, size * .35, {
      angle: wave, depth: 3, origin: [.19, .83],
    });
    if (!this.motion.matches && speechTime >= 0 && speechTime < 4100 && Math.sin(speechTime / 88) > .1) {
      this.signals.fillStyle(0x663b35, .9).fillEllipse(x + size * .031, y - height * .174, size * .081, size * .046);
    }
  }

  kitchen(width, elapsed, speechTime) {
    const { x, y, size } = this.layout.mum;
    const entrance = 1 - Math.min(elapsed / 750, 1);
    this.mother(x + width * .13 * entrance, y + Math.sin(elapsed / 58) * entrance * 5, size, elapsed, speechTime);
  }

  dining(elapsed, arrived, speaker, sinceCue = Infinity, showTable = true) {
    const { table, mum, dad, target } = this.layout;
    const nod = !this.motion.matches && sinceCue >= 0 && sinceCue < 850 ? Math.sin(sinceCue / 850 * Math.PI) * 9 : 0;
    this.sprite('left-chair', 'dining-chair', mum.x, mum.y + mum.size * .24, table.size * .26, { depth: 1 });
    this.sprite('right-chair', 'dining-chair', dad.x, dad.y + dad.size * .24, table.size * .26, { depth: 1 });
    this.mother(mum.x, mum.y - (speaker === 'mum' ? nod : 0), mum.size, elapsed);
    this.sprite('dad', 'dad', dad.x, dad.y - (speaker === 'dad' ? nod : 0), dad.size * .625, { depth: 2 });
    if (showTable) this.sprite('table', 'dining-table', table.x, table.y, table.size, { depth: 4 });
    if (!arrived) {
      const motion = this.motion.matches;
      const pulse = motion ? .7 : .66 + .26 * Math.sin(elapsed / 320);
      const y = target.y - 51 + (motion ? 0 : Math.sin(elapsed / 175) * 5);
      this.signals.fillStyle(0xffdf77, pulse).fillCircle(target.x, target.y, 35);
      this.signals.lineStyle(3.5, 0x375f4e).strokeCircle(target.x, target.y, 35);
      this.signals.lineStyle(5, 0x375f4e).lineBetween(target.x, y - 18, target.x, y + 2)
        .lineBetween(target.x - 8, y - 6, target.x, y + 2).lineBetween(target.x, y + 2, target.x + 8, y - 6);
    }
  }
}
