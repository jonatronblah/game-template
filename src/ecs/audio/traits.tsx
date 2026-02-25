import { trait } from "koota";

export const AudioSource = trait({
    type: "synth" | "sample" | "ambient",
    volume: 0.5,
    loop: false,
});

export const AudioListener = trait();

export const AudioZone = trait({
    name: "",
    position: { x: 0, y: 0, z: 0 },
    radius: 10,
});