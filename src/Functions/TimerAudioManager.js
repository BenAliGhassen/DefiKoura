import TimerAudio from '../Audio/30 Second Ticking Countdown Timer With Alarm.mp3';

// The first 5 seconds of the file are an intro: the 30 second countdown starts after them
const INTRO = 5;
const TimerSound = new Audio(TimerAudio);

// elapsed: seconds already used, so that the sound always matches the timer
export function Play(elapsed = 0) {
  TimerSound.currentTime = INTRO + elapsed;
  TimerSound.play()?.catch(() => {}); // refused by the browser, or stopped before it started
}

export function Stop() {
  TimerSound.pause();
}
