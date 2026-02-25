import { useWorld } from "koota/react";
import { useEffect, useRef } from "react";
import { useRapier } from "@react-three/rapier";
import { Collider as ColliderTrait, PhysicsPosition, PhysicsRotation, Position, RigidBody } from "../shared/traits";

/**
 * PhysicsCollider component that creates a collider in Rapier physics
 * and syncs it with the Koota ECS world.
 * 
 * Note: This component is meant to be used inside a PhysicsBody.
 * The actual collider is created via the RigidBody component's collider prop.
 */
export function PhysicsCollider({
    children,
    shape = "box",
    size = { x: 1, y: 1, z: 1 },
    position = [0, 0, 0],
    rotation = [0, 0, 0, 1],
}: {
    children: React.ReactNode;
    shape?: "box" | "sphere" | "cylinder" | "capsule";
    size?: { x: number; y: number; z: number };
    position?: [x: number, y: number, z: number];
    rotation?: [x: number, y: number, z: number, w: number];
}) {
    const world = useWorld();
    const [x, y, z] = position;
    const [rx, ry, rz, rw] = rotation;

    useEffect(() => {
        const entity = world.spawn(
            ColliderTrait({
                shape,
                size,
            }),
            PhysicsPosition({ x, y, z }),
            PhysicsRotation({ x: rx, y: ry, z: rz, w: rw }),
            Position({ x, y, z }),
        );

        return () => {
            entity.destroy();
        };
    }, [world, x, y, z, rx, ry, rz, rw, shape, size]);

    // Note: This component is meant to be used inside a PhysicsBody
    // The actual collider is created via the RigidBody component's collider prop
    return <>{children}</>;
}
