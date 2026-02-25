import { useFrame } from "@react-three/fiber";
import { useRapier, RigidBody } from "@react-three/rapier";
import { createWorld, type World } from "koota";
import { useWorld, WorldProvider } from "koota/react";
import { createContext, use, useMemo, type ReactNode } from "react";
import { physicsSyncSystem } from "../ecs/physics/system";

export function PhysicsRootProvider({ children }: { children: ReactNode }) {
    const world = useMemo(() => createWorld(), []);

    return <WorldProvider world={world}>{children}</WorldProvider>;
}

const PhysicsNestedCheck = createContext(false);

export function PhysicsProvider({
    children,
    physicsSyncEnabled = true,
}: {
    children: ReactNode;
    physicsSyncEnabled?: boolean;
}) {
    const isNested = use(PhysicsNestedCheck);
    const world = useWorld();

    useFrame((_, delta) => {
        if (isNested) {
            return;
        }

        if (physicsSyncEnabled) {
            physicsSyncSystem(world, delta);
        }
    });

    return <PhysicsNestedCheck value>{children}</PhysicsNestedCheck>;
}

export { PhysicsBody } from "../ecs/physics/body";
export { PhysicsCollider } from "../ecs/physics/collider";
export { physicsSyncSystem } from "../ecs/physics/systems";
