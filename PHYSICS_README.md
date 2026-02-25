# Physics Integration with @react-three/rapier

This document describes how to integrate Rapier physics into your Koota ECS-based game.

## Architecture

The physics integration follows the same pattern as your existing ECS systems:

```
┌─────────────────────────────────────────┐
│  PhysicsRootProvider                    │
│  - Creates Koota world                  │
│  ┌─────────────────────────────────┐   │
│  │  PhysicsProvider                │   │
│  │  - Runs physicsSyncSystem       │   │
│  │    every frame                  │   │
│  │  ┌───────────────────────────┐  │   │
│  │  │  Physics Components       │  │   │
│  │  │  - PhysicsBody            │  │   │
│  │  │  - PhysicsCollider        │  │   │
│  │  └───────────────────────────┘  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Components

### PhysicsBody

Creates a RigidBody in Rapier physics and syncs it with the ECS world.

```tsx
<PhysicsBody
  type="dynamic" // "fixed" | "dynamic" | "kinematic"
  mass={1}
  restitution={0.3}
  friction={0.5}
>
  {/* Your 3D content */}
</PhysicsBody>
```

**Traits added to ECS:**

- `RigidBody` - Physics body configuration
- `PhysicsPosition` - Current physics position
- `PhysicsRotation` - Current physics rotation
- `Position` - Synced position for rendering

### PhysicsCollider

Creates a collider for collision detection. Must be used inside a `PhysicsBody`.

```tsx
<PhysicsBody type="dynamic">
  <PhysicsCollider
    shape="box" // "box" | "sphere" | "cylinder" | "capsule"
    size={{ x: 1, y: 1, z: 1 }}
  >
    {/* Your 3D content */}
  </PhysicsCollider>
</PhysicsBody>
```

**Traits added to ECS:**

- `Collider` - Collider configuration
- `PhysicsPosition` - Current physics position
- `PhysicsRotation` - Current physics rotation

## Systems

### physicsSyncSystem

Syncs physics body positions to ECS traits and vice versa. Runs every frame.

**Configuration:** Controlled via `physicsSyncEnabled` prop in `KootaSystems` or `CanvasProvider`.

## Usage

### Basic Setup

1. Wrap your app with `PhysicsRootProvider` and `PhysicsProvider`:

```tsx
import { PhysicsRootProvider, PhysicsProvider } from "../src/physics/provider";

<PhysicsRootProvider>
  <PhysicsProvider>
    <App />
  </PhysicsProvider>
</PhysicsRootProvider>;
```

2. Add physics bodies to your scene:

```tsx
import { PhysicsBody } from "../src/ecs/physics/body";

<PhysicsBody type="dynamic" mass={1}>
  <mesh>
    <boxGeometry />
    <meshStandardMaterial />
  </mesh>
</PhysicsBody>;
```

### Querying Physics Entities

```tsx
import { useQuery } from "koota/react";
import { RigidBody, PhysicsPosition } from "../src/ecs/shared/traits";

function PhysicsDebug() {
  const physicsBodies = useQuery(RigidBody, PhysicsPosition);

  return (
    <group>
      {physicsBodies.map((entity) => {
        const pos = entity.get(PhysicsPosition);
        return (
          <DebugMarker key={entity.id()} position={[pos.x, pos.y, pos.z]} />
        );
      })}
    </group>
  );
}
```

### Applying Forces

```tsx
import { useWorld } from "koota/react";
import { RigidBody } from "../src/ecs/shared/traits";

function ApplyForceButton() {
  const world = useWorld();

  const handleApplyForce = () => {
    const body = world.queryFirst(RigidBody);
    if (body) {
      // Apply force to the physics body
      // Note: You'll need to access the Rapier RigidBody ref for this
    }
  };

  return <button onClick={handleApplyForce}>Apply Force</button>;
}
```

## Traits

### RigidBody

```tsx
RigidBody({
  type: "fixed" | "dynamic" | "kinematic",
  mass: number,
  restitution: number,
  friction: number,
});
```

### Collider

```tsx
Collider({
  shape: "box" | "sphere" | "cylinder" | "capsule",
  size: { x: number, y: number, z: number },
});
```

### PhysicsPosition

```tsx
PhysicsPosition({ x: number, y: number, z: number });
```

### PhysicsRotation

```tsx
PhysicsRotation({ x: number, y: number, z: number, w: number });
```

## Example: Physics Level

See `src/ecs/levels/physics.tsx` for a complete example of a physics-enabled level.

## Troubleshooting

### Physics not syncing

- Ensure `physicsSyncEnabled` is `true` in your provider
- Check that `PhysicsBody` components are properly mounted
- Verify that the physics world is being updated (check browser console for errors)

### Collision not working

- Ensure both objects have `PhysicsBody` components
- Verify collider shapes and sizes are correct
- Check that at least one body has `type="dynamic"` or `type="kinematic"`

## Performance

- Use `fixed` bodies for static objects (ground, walls)
- Use `dynamic` bodies only for objects that need physics simulation
- Consider using simpler collider shapes for better performance
- Disable physics sync when not needed (e.g., during UI menus)
