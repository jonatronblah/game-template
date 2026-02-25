import { useWorld } from "koota/react";
import { useEffect, useRef } from "react";
import { AudioListener, PhysicsPosition } from "../ecs/audio";

/**
 * AudioListener component that attaches to the camera
 * and provides spatial audio listening capabilities.
 */
export function AudioListenerComponent({
    position = [0, 0, 0],
}: {
    position?: [x: number, y: number, z: number];
}) {
    const world = useWorld();
    const [x, y, z] = position;
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const entity = world.spawn(
            AudioListener(),
            PhysicsPosition({ x, y, z }),
        );

        return () => {
            entity.destroy();
        };
    }, [world, x, y, z]);

    return <div ref={ref} style={{ display: "none" }} />;
}