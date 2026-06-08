import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGameStore } from "../stores/gameStore";

export default function FireEffect({ position }) {
	const fireIntensity = useGameStore((s) => s.fireIntensity);
	const groupRef = useRef();
	const meshRef = useRef();

	useFrame((state) => {
		if (meshRef.current && fireIntensity > 0) {
			const t = state.clock.elapsedTime;
			meshRef.current.scale.y = 0.8 + Math.sin(t * 10) * 0.2;
			meshRef.current.scale.x = 0.8 + Math.cos(t * 8) * 0.2;
		}
	});

	if (fireIntensity <= 0) return null;

	return (
		<group ref={groupRef} position={position}>
			{/* Fire glow light */}
			<pointLight
				position={[0, 0.3, 0]}
				intensity={fireIntensity * 2}
				color="#ff4500"
				distance={5}
				decay={2}
			/>

			{/* Simple fire cone */}
			<mesh ref={meshRef} position={[0, 0.3, 0]}>
				<coneGeometry args={[0.15, 0.5, 8]} />
				<meshStandardMaterial
					color="#ff4400"
					emissive="#ff2200"
					emissiveIntensity={2}
					transparent
					opacity={0.9}
				/>
			</mesh>

			{/* Inner flame */}
			<mesh position={[0, 0.25, 0]}>
				<coneGeometry args={[0.08, 0.35, 8]} />
				<meshStandardMaterial
					color="#ffaa00"
					emissive="#ff8800"
					emissiveIntensity={3}
				/>
			</mesh>

			{/* Smoke effect - simple plane */}
			<mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
				<planeGeometry args={[0.5, 0.5]} />
				<meshStandardMaterial
					color="#555555"
					transparent
					opacity={0.3 * fireIntensity}
				/>
			</mesh>
		</group>
	);
}
