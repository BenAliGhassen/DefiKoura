import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Stop } from './TimerAudioManager';

// Length of the ticking sound: with less time, it starts later so that it ends with the timer
const SOUND_SECONDS = 30;

/**
 * The rules shared by the three rounds: question number, countdown and pauses.
 *
 * nbQuestions: number of questions in the round
 * seconds:     time for one question
 * sound:       ticking sound or not
 * enabled:     false to stop the countdown (nobody is answering)
 * onTimeout:   called once when the time of a question is over
 */
export function useRound({ nbQuestions, seconds, sound = true, enabled = true, onTimeout }) {
  const [Qnumber, setQnumber] = useState(0);
  const [time, setTime] = useState(seconds);
  const [paused, setPaused] = useState(false);

  // A ref changes immediately (a state waits for the next render),
  // so a double click cannot get in twice
  const pausedRef = useRef(false);
  const timeoutRef = useRef(null);
  const timeRef = useRef(time);
  timeRef.current = time;
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  const finished = Qnumber >= nbQuestions;
  const running = enabled && !paused && !finished;

  // Countdown: it stops while a popup is on the screen
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => setTime(prev => Math.max(prev - 1, 0)), 1000);
    return () => clearInterval(interval);
  }, [running, Qnumber]);

  // Ticking sound: it follows the countdown and stops with it
  useEffect(() => {
    if (!running || !sound) return;
    // With more time than the sound, it waits for the last 30 seconds
    const wait = Math.max(timeRef.current - SOUND_SECONDS, 0) * 1000;
    const start = setTimeout(() => Play(Math.max(SOUND_SECONDS - timeRef.current, 0)), wait);
    return () => { clearTimeout(start); Stop(); };
  }, [running, Qnumber, sound]);

  useEffect(() => {
    if (running && time === 0) onTimeoutRef.current();
  }, [running, time]);

  // Leaving the page cancels the pause in progress
  useEffect(() => () => {
    clearTimeout(timeoutRef.current);
    pausedRef.current = false;
  }, []);

  // Blocks the game for `ms`, then calls `after`. Returns false if it is already blocked.
  const pause = useCallback((ms, after) => {
    if (pausedRef.current) return false;
    pausedRef.current = true;
    setPaused(true);
    timeoutRef.current = setTimeout(() => {
      pausedRef.current = false;
      setPaused(false);
      if (after) after();
    }, ms);
    return true;
  }, []);

  const isPaused = useCallback(() => pausedRef.current, []);

  // nextSeconds: when the next question does not have the same time
  const nextQuestion = useCallback((nextSeconds = seconds) => {
    setQnumber(prev => prev + 1);
    setTime(nextSeconds);
  }, [seconds]);

  const addTime = useCallback((extra, max = seconds) => {
    setTime(prev => Math.min(prev + extra, max));
  }, [seconds]);

  return { Qnumber, time, finished, pause, isPaused, nextQuestion, addTime };
}
