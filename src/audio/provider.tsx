import { useFrame } from "@react-three/fiber";
import { createWorld, type World } from "koota";
import { useWorld, WorldProvider } from "koota/react";
import { createContext, use, useMemo, type ReactNode, useEffect, useRef } from "react";
import * as Tone from "tone";
import { audioSystem } from "../ecs/audio/system";
import { AudioListener, PhysicsPosition, SoundEvent } from "../ecs/audio";

export function AudioRootProvider({ children }: { children: ReactNode }) {
    const world = useMemo(() => createWorld(), []);

    return <WorldProvider world={world}>{children}</WorldProvider>;
}

const AudioNestedCheck = createContext(false);

export function AudioProvider({
    children,
    audioEnabled = true,
}: {
    children: ReactNode;
    audioEnabled?: boolean;
}) {
    const isNested = use(AudioNestedCheck);
    const world = useWorld();
    const audioContextRef = useRef<Tone.Context | null>(null);
    const listenerRef = useRef<Tone.Panner3D | null>(null);

    // Initialize Tone.js audio context
    useEffect(() => {
        if (!audioEnabled) return;

        // Initialize Tone.js
        Tone.start().then(() => {
            console.log("Tone.js audio context started");

            // Create audio context
            audioContextRef.current = Tone.getContext();

            // Create 3D panner for spatial audio
            listenerRef.current = new Tone.Panner3D({
                positionX: 0,
                positionY: 0,
                positionZ: 0,
                orientationX: 0,
                orientationY: 0,
                orientationZ: -1,
            }).toDestination();
        });

        return () => {
            // Tone.js doesn't have a global stop method
            // Just clean up the context
            if (audioContextRef.current) {
                audioContextRef.current.close();
            }
        };
    }, [audioEnabled]);

    // Update listener position every frame
    useFrame((_, delta) => {
        if (isNested || !audioEnabled) return;

        // Run audio system
        audioSystem(world, delta);

        // Update listener position from camera
        const listenerEntity = world.queryFirst(AudioListener);
        if (listenerEntity && listenerRef.current) {
            const pos = listenerEntity.get(PhysicsPosition);
            if (pos) {
                listenerRef.current.positionX.value = pos.x;
                listenerRef.current.positionY.value = pos.y;
                listenerRef.current.positionZ.value = pos.z;
            }
        }
    });

    return <AudioNestedCheck value>{children}</AudioNestedCheck>;
}

// Helper to play a sound with spatial positioning
export function playSound(
    world: World,
    name: string,
    position: { x: number; y: number; z: number },
    volume: number = 1,
    type: "synth" | "sample" = "synth",
) {
    // In a real implementation, this would:
    // 1. Look up the sound by name (from a sound library)
    // 2. Calculate volume based on distance (attenuation)
    // 3. Play the sound with spatial audio using Tone.Panner3D

    console.log(`Playing sound: ${name} at position [${position.x}, ${position.y}, ${position.z}], volume: ${volume}`);

    // For now, just return a dummy entity
    return world.spawn();
}

// Helper to spawn an audio listener
export function spawnAudioListener(world: World, position: { x: number; y: number; z: number }) {
    return world.spawn(AudioListener(), PhysicsPosition(position));
}

// Helper to spawn an audio source
export function spawnAudioSource(
    world: World,
    position: { x: number; y: number; z: number },
    type: "synth" | "sample" | "ambient" = "synth",
    volume: number = 0.5,
) {
    return world.spawn(
        AudioSource({ type, volume, loop: type === "ambient" }),
        PhysicsPosition(position),
    );
}
