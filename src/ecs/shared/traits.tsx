import { trait } from "koota";
import { Object3D } from "three";

export const Position = trait({ x: 0, y: 0, z: 0 });

export const Velocity = trait({ x: 0, y: 0, z: 0 });

export const Mesh = trait(() => new Object3D());

export const Focused = trait();

export const Target = trait();

export const CameraControlsEnabled = trait();

export const RigidBody = trait({
    type: "fixed" as "fixed" | "dynamic" | "kinematic",
    mass: 1,
    restitution: 0.3,
    friction: 0.5,
});

export const Collider = trait({
    shape: "box" as "box" | "sphere" | "cylinder" | "capsule",
    size: { x: 1, y: 1, z: 1 },
});

export const PhysicsPosition = trait({ x: 0, y: 0, z: 0 });
export const PhysicsRotation = trait({ x: 0, y: 0, z: 0, w: 1 });
