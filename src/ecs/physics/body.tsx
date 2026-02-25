import { useWorld } from "koota/react";
import { useEffect, useRef } from "react";
import { RigidBody as RapierRigidBody } from "@react-three/rapier";
import { Mesh, PhysicsPosition, PhysicsRotation, Position, RigidBody as RigidBodyTrait } from "../shared/traits";

/**
 * PhysicsBody component that creates a RigidBody in Rapier physics
 * and syncs it with the Koota ECS world.
 */
export function PhysicsBody({
    children,
    position = [0, 0, 0],
    rotation = [0, 0, 0, 1],
    type = "dynamic",
    mass = 1,
    restitution = 0.3,
    friction = 0.5,
}: {
    children: React.ReactNode;
    position?: [x: number, y: number, z: number];
    rotation?: [x: number, y: number, z: number, w: number];
    type?: "fixed" | "dynamic" | "kinematic";
    mass?: number;
    restitution?: number;
    friction?: number;
}) {
    const world = useWorld();
    const ref = useRef<RapierRigidBody>(null);
    const [x, y, z] = position;
    const [rx, ry, rz, rw] = rotation;

    useEffect(() => {
        if (!ref.current) {
            return;
        }

        const entity = world.spawn(
            RigidBodyTrait({
                type,
                mass,
                restitution,
                friction,
            }),
            PhysicsPosition({ x, y, z }),
            PhysicsRotation({ x: rx, y: ry, z: rz, w: rw }),
            Position({ x, y, z }),
        );

        return () => {
            entity.destroy();
        };
    }, [world, x, y, z, rx, ry, rz, rw, type, mass, restitution, friction]);

    return (
        <RigidBody
            ref={ref}
            position={position}
            rotation={rotation}
            type={type}
            mass={mass}
            restitution={restitution}
            friction={friction}
        >
            {children}
        </RigidBody>
    );
}
