import { useWorld } from "koota/react";
import { useEffect, useRef } from "react";
import { CameraControls as CameraControlsImpl } from "@react-three/drei";
import { CameraControls as CameraControlsTrait } from "./traits";

/**
 * CameraControls component that integrates @react-three/drei's CameraControls
 * with the Koota ECS.
 * 
 * This component spawns an ECS entity with the CameraControls trait when mounted
 * and destroys it when unmounted. The actual camera controls are managed by
 * the CameraControls component from drei.
 * 
 * Usage: Add this component inside your Canvas, typically alongside your Camera component.
 */
export function CameraControls() {
    const world = useWorld();
    const ref = useRef<CameraControlsImpl>(null);

    useEffect(() => {
        if (!ref.current) {
            return;
        }

        const entity = world.spawn(CameraControlsTrait);

        return () => {
            entity.destroy();
        };
    }, [world]);

    return <CameraControlsImpl ref={ref} />;
}
