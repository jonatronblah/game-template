import { PhysicsBody } from "../../physics/body";
import { PhysicsCollider } from "../../physics/collider";
import { Controller } from "../entities/controller";
import { Cursor } from "../entities/cursor";
import { Land } from "../entities/land";
import { AudioListenerComponent } from "../../ecs/audio/listener";

export function PhysicsLevel() {
    return (
        <>
            {/* Audio listener attached to camera */}
            <AudioListenerComponent position={[0, 3, 0]} />

            {/* Physics-enabled controller with collision */}
            <PhysicsBody type="dynamic" mass={1}>
                <PhysicsCollider shape="box" size={{ x: 0.3, y: 0.8, z: 0.3 }}>
                    <Controller speed={5}>
                        <mesh castShadow position={[0, 0.4, 0]} receiveShadow>
                            <boxGeometry args={[0.3, 0.8, 0.3]} />
                            <meshStandardMaterial color="red" />
                        </mesh>
                    </Controller>
                </PhysicsCollider>
            </PhysicsBody>

            {/* Static ground plane */}
            <PhysicsBody type="fixed">
                <PhysicsCollider shape="box" size={{ x: 6, y: 0.1, z: 6 }}>
                    <Land>
                        <mesh position={[0, -0.06, 0]} receiveShadow>
                            <boxGeometry args={[6, 0.1, 6]} />
                            <meshStandardMaterial color="white" />
                        </mesh>
                    </Land>
                </PhysicsCollider>
            </PhysicsBody>

            <Cursor />
            <ambientLight />
            <directionalLight
                castShadow
                intensity={1}
                position={[-2.97, 3.17, 0]}
                shadow-mapSize-height={1024}
                shadow-mapSize-width={1024}
            />
        </>
    );
}
