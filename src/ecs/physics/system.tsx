import { type ECSSystem } from "../../types";
import { PhysicsPosition, PhysicsRotation, Position, RigidBody } from "../shared/traits";

/**
 * Syncs physics body positions to ECS traits and vice versa.
 * This system runs every frame to keep the physics simulation in sync with the ECS world.
 */
export const physicsSyncSystem: ECSSystem = (world, delta) => {
    // Sync physics positions to ECS traits
    const rigidBodies = world.query(RigidBody);

    for (const entity of rigidBodies) {
        const rigidBody = entity.get(RigidBody);
        const physicsPos = entity.get(PhysicsPosition);
        const physicsRot = entity.get(PhysicsRotation);

        if (rigidBody && physicsPos && physicsRot) {
            // Update ECS position and rotation from physics
            entity.set(Position, {
                x: physicsPos.x,
                y: physicsPos.y,
                z: physicsPos.z,
            });
            entity.set(PhysicsRotation, {
                x: physicsRot.x,
                y: physicsRot.y,
                z: physicsRot.z,
                w: physicsRot.w,
            });
        }
    }
};
