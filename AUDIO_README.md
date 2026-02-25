# Audio System with Tone.js

This document describes how to integrate Tone.js audio into your Koota ECS-based game.

## Architecture

The audio system follows the same pattern as your existing ECS systems:

```
┌─────────────────────────────────────────┐
│  AudioRootProvider                      │
│  - Creates Koota world                  │
│  ┌─────────────────────────────────┐   │
│  │  AudioProvider                  │   │
│  │  - Runs audioSystem every frame │   │
│  │  - Updates listener position    │   │
│  │  ┌───────────────────────────┐  │   │
│  │  │  Audio Components         │  │   │
│  │  │  - AudioListener          │  │   │
│  │  │  - SoundEvent             │  │   │
│  │  └───────────────────────────┘  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Components

### AudioListenerComponent

Attaches to the camera and provides spatial audio listening capabilities.

```tsx
<AudioListenerComponent position={[0, 3, 0]} />
```

**Traits added to ECS:**

- `AudioListener` - Marks entity as audio listener
- `PhysicsPosition` - Listener position for spatial audio

## Systems

### audioSystem

Processes sound events and plays them with spatial positioning relative to the listener.

**Configuration:** Controlled via `audioEnabled` prop in `KootaSystems` or `CanvasProvider`.

## Usage

### Basic Setup

1. Wrap your app with `AudioRootProvider` and `AudioProvider`:

```tsx
import { AudioRootProvider, AudioProvider } from "./src/audio";

<AudioRootProvider>
  <AudioProvider audioEnabled={true}>
    <App />
  </AudioProvider>
</AudioRootProvider>;
```

2. Add audio listener to your camera:

```tsx
import { AudioListenerComponent } from "./src/ecs/audio/listener";

<AudioListenerComponent position={[0, 3, 0]} />;
```

3. Play sounds:

```tsx
import { playSound } from "./src/audio";

// Play a sound at a position
playSound(world, "jump", { x: 0, y: 1, z: 0 }, 1);
```

### Sound Effects

The audio system provides several built-in sound effects:

- `jump` - High pitch ascending for jumping
- `land` - Low pitch descending for landing
- `collect` - Pleasant chime for collecting items
- `hit` - Harsh sound for damage
- `ambient` - Background ambient sound

### Using useSoundEffects Hook

```tsx
import { useSoundEffects } from "./src/audio/sounds";

function MyComponent() {
  const { playSound, playPositionalSound } = useSoundEffects();

  const handleJump = () => {
    playSound("jump", 1);
  };

  const handleLand = () => {
    playPositionalSound("land", { x: 0, y: 0, z: 0 }, 0.8);
  };

  return <button onClick={handleJump}>Jump</button>;
}
```

## Traits

### AudioListener

```tsx
AudioListener();
```

### SoundEvent

```tsx
SoundEvent({
  name: string,
  position: { x: number, y: number, z: number },
  volume: number,
});
```

### AudioSource

```tsx
AudioSource({
  type: "synth" | "sample" | "ambient",
  volume: number,
  loop: boolean,
});
```

### AudioZone

```tsx
AudioZone({
  name: string,
  position: { x: number, y: number, z: number },
  radius: number,
});
```

## Example: Audio Level

```tsx
import { AudioListenerComponent } from "./src/ecs/audio/listener";
import { PhysicsBody } from "./src/physics/body";
import { PhysicsCollider } from "./src/physics/collider";

export function AudioLevel() {
  return (
    <>
      {/* Audio listener attached to camera */}
      <AudioListenerComponent position={[0, 3, 0]} />

      {/* Physics body with collision audio */}
      <PhysicsBody type="dynamic" mass={1}>
        <PhysicsCollider shape="box" size={{ x: 1, y: 1, z: 1 }}>
          <mesh>
            <boxGeometry />
            <meshStandardMaterial />
          </mesh>
        </PhysicsCollider>
      </PhysicsBody>
    </>
  );
}
```

## Troubleshooting

### Audio not playing

- Ensure `audioEnabled` is `true` in your provider
- Check that Tone.js context is started (user interaction required)
- Verify audio listener is properly mounted
- Check browser console for errors

### Spatial audio not working

- Ensure `AudioListenerComponent` is attached to the camera
- Verify sound events have valid positions
- Check that listener and sound positions are in the same coordinate space

## Performance

- Use `audioEnabled` to disable audio when not needed (e.g., during UI menus)
- Limit the number of simultaneous sound events
- Consider using simpler synth sounds instead of samples for better performance
- Use `AudioZone` to limit audio range for ambient sounds

## Integration with Physics

The audio system integrates with the physics system to generate sounds for physical actions:

- **Landing**: Plays when a dynamic body lands on the ground
- **Collision**: Plays when physics bodies collide
- **Positional Audio**: Sounds are played relative to the listener's position

Enable physics collision audio via `physicsCollisionAudioEnabled` prop.
