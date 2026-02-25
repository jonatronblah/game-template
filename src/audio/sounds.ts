import { useRef, useCallback } from "react";
import * as Tone from "tone";

/**
 * Sound effects manager for generating synthetic sounds
 */
export function useSoundEffects() {
  const synthRef = useRef<Tone.PolySynth | null>(null);
  const samplerRef = useRef<Tone.Sampler | null>(null);
  const reverbRef = useRef<Tone.Reverb | null>(null);

  // Initialize audio effects
  const init = useCallback(() => {
    // Create polyphonic synth for sound effects
    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: "triangle" },
      envelope: {
        attack: 0.01,
        decay: 0.1,
        sustain: 0.1,
        release: 1,
      },
    }).toDestination();

    // Create reverb for spatial audio
    reverbRef.current = new Tone.Reverb({
      decay: 2,
      wet: 0.3,
    }).toDestination();

    // Connect synth to reverb
    if (synthRef.current) {
      synthRef.current.connect(reverbRef.current);
    }

    console.log("Sound effects initialized");
  }, []);

  // Play a sound effect
  const playSound = useCallback(
    (type: "jump" | "land" | "collect" | "hit" | "ambient", volume: number = 1) => {
      if (!synthRef.current) {
        init();
        return;
      }

      const now = Tone.now();

      switch (type) {
        case "jump":
          // High pitch ascending for jump
          synthRef.current.triggerAttackRelease(
            ["C5", "E5", "G5"],
            "8n",
            now,
            volume * 0.5,
          );
          break;

        case "land":
          // Low pitch descending for landing
          synthRef.current.triggerAttackRelease(
            ["C3", "G2"],
            "16n",
            now,
            volume * 0.7,
          );
          break;

        case "collect":
          // Pleasant chime for collecting items
          synthRef.current.triggerAttackRelease(
            ["E5", "G5", "C6"],
            "16n",
            now,
            volume * 0.4,
          );
          break;

        case "hit":
          // Harsh sound for damage
          synthRef.current.triggerAttackRelease(
            ["C2", "C#2"],
            "8n",
            now,
            volume * 0.6,
          );
          break;

        case "ambient":
          // Background ambient sound
          synthRef.current.triggerAttackRelease(
            ["C3", "E3", "G3"],
            "4n",
            now,
            volume * 0.2,
          );
          break;
      }
    },
    [init],
  );

  // Play a 3D positional sound
  const playPositionalSound = useCallback(
    (
      type: "jump" | "land" | "collect" | "hit",
      position: { x: number; y: number; z: number },
      volume: number = 1,
    ) => {
      // For now, just play the sound without spatial audio
      // In a full implementation, you would use Tone.Panner3D
      playSound(type, volume);
    },
    [playSound],
  );

  // Stop all sounds
  const stopAll = useCallback(() => {
    Tone.stop();
    console.log("All sounds stopped");
  }, []);

  return {
    init,
    playSound,
    playPositionalSound,
    stopAll,
  };
}
