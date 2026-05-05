import { Howl } from 'howler';

const sounds: Record<string, Howl> = {};

export function playBgm(name: string) {
  stopBgm();
  const howl = new Howl({
    src: [`/audio/${name}.mp3`],
    loop: true,
    volume: 0.4,
  });
  sounds[name] = howl;
  howl.play();
}

export function stopBgm() {
  Object.values(sounds).forEach((h) => h.stop());
}

export function playSfx(name: string) {
  const howl = new Howl({
    src: [`/audio/${name}.mp3`],
    volume: 0.6,
  });
  howl.play();
}
