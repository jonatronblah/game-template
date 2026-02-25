import { type ReactNode } from "react";
import { KootaSystems, RootProviders } from "../src/providers";

export function GlobalProvider({ children }: { children: ReactNode }) {
  return <RootProviders>{children}</RootProviders>;
}

export function CanvasProvider({
  audioEnabled = true,
  cameraFollowFocusedSystem = true,
  children,
  cursorPositionFromLandSystem = true,
  physicsSyncEnabled = true,
  positionFromVelocitySystem = true,
  velocityTowardsTargetSystem = true,
}: {
  audioEnabled?: boolean;
  cameraFollowFocusedSystem?: boolean;
  children: ReactNode;
  cursorPositionFromLandSystem?: boolean;
  physicsSyncEnabled?: boolean;
  positionFromVelocitySystem?: boolean;
  velocityTowardsTargetSystem?: boolean;
}) {
  return (
    <KootaSystems
      audioEnabled={audioEnabled}
      cameraFollowFocusedSystem={cameraFollowFocusedSystem}
      cursorPositionFromLandSystem={cursorPositionFromLandSystem}
      physicsSyncEnabled={physicsSyncEnabled}
      positionFromVelocitySystem={positionFromVelocitySystem}
      velocityTowardsTargetSystem={velocityTowardsTargetSystem}
    >
      {children}
    </KootaSystems>
  );
}
