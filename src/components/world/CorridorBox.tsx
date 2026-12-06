/** Shared axis-aligned textured box primitive for the 3D hospital corridor. */
export function Box({
  p,
  s,
  color,
  rough = 0.85,
  metal = 0,
  cast = false,
}: {
  p: [number, number, number];
  s: [number, number, number];
  color: string;
  rough?: number;
  metal?: number;
  cast?: boolean;
}) {
  return (
    <mesh position={p} castShadow={cast} receiveShadow>
      <boxGeometry args={s} />
      <meshStandardMaterial color={color} roughness={rough} metalness={metal} />
    </mesh>
  );
}
