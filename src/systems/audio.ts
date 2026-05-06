import { Howl } from 'howler';

let currentBgm: Howl | null = null;

export function playBgm(name: string) {
  stopBgm();
  currentBgm = new Howl({
    src: [`/audio/${name}.mp3`],
    loop: true,
    volume: 0.4,
  });
  currentBgm.play();
}

export function stopBgm() {
  if (currentBgm) {
    currentBgm.stop();
    currentBgm.unload();
    currentBgm = null;
  }
}

export function playSfx(name: string) {
  const howl = new Howl({
    src: [`/audio/${name}.mp3`],
    volume: 0.6,
  });
  howl.play();
  howl.on('end', () => howl.unload());
}
