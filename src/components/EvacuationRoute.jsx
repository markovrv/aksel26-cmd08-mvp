import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useGameStore } from "../stores/gameStore";

export default function EvacuationRoute() {
	const waypointsPassed = useGameStore((s) => s.waypointsPassed);
	const passWaypoint = useGameStore((s) => s.passWaypoint);
	const addCorrectAction = useGameStore((s) => s.addCorrectAction);
	const setPhase = useGameStore((s) => s.setPhase);
	const checkEvacuationValidity = useGameStore(
		(s) => s.checkEvacuationValidity,
	);

	const waypoints = [
		{ id: "A", position: [-3, 0.05, 5], label: "Точка A" },
		{ id: "B", position: [-5, 0.05, 0], label: "Точка B" },
		{ id: "Exit", position: [2, 0.05, -6], label: "Выход" },
	];

	return (
		<group>
			{/* Animated arrows on the floor */}
			<AnimatedArrows />

			{/* Waypoint triggers */}
			{waypoints.map((wp) => (
				<WaypointMarker
					key={wp.id}
					id={wp.id}
					position={wp.position}
					isPassed={waypointsPassed[wp.id]}
					onPass={() => {
						passWaypoint(wp.id);
						addCorrectAction(`Пройдена точка ${wp.id}`);

						// Check if all waypoints passed
						if (wp.id === "Exit") {
							// Validate all required actions were completed
							checkEvacuationValidity();
							setTimeout(() => {
								setPhase(4);
							}, 1000);
						}
					}}
				/>
			))}

			{/* Evacuation door */}
			<EvacuationDoor position={[2, 0, -7.85]} rotation={[0, 0, 0]} />
		</group>
	);
}

function AnimatedArrows() {
	const groupRef = useRef();

	// Create arrow positions along the route
	const arrowPositions = [
		[-1, 0.06, 6],
		[-2, 0.06, 5.5],
		[-3, 0.06, 5],
		[-4, 0.06, 3],
		[-5, 0.06, 1],
		[-5, 0.06, -1],
		[-4, 0.06, -3],
		[-2, 0.06, -4.5],
		[0, 0.06, -5],
		[2, 0.06, -5.5],
	];

	return (
		<group ref={groupRef}>
			{arrowPositions.map((pos, i) => (
				<Arrow key={i} position={pos} index={i} />
			))}
		</group>
	);
}

function Arrow({ position, index }) {
	const meshRef = useRef();

	useFrame((state) => {
		if (meshRef.current) {
			const t = state.clock.elapsedTime + index * 0.5;
			meshRef.current.material.opacity = 0.5 + Math.sin(t * 3) * 0.3;
		}
	});

	return (
		<group position={position} rotation={[0, Math.PI / 2, 0]}>
			{/* Arrow shape */}
			<mesh ref={meshRef}>
				<coneGeometry args={[0.15, 0.3, 3]} />
				<meshStandardMaterial
					color="#00CC44"
					emissive="#00CC44"
					emissiveIntensity={0.8}
					transparent
					opacity={0.8}
				/>
			</mesh>
			{/* Glow effect */}
			<mesh position={[0, 0, 0.01]}>
				<circleGeometry args={[0.25, 16]} />
				<meshStandardMaterial
					color="#00FF00"
					emissive="#00FF00"
					emissiveIntensity={0.3}
					transparent
					opacity={0.3}
				/>
			</mesh>
		</group>
	);
}

function WaypointMarker({ id, position, isPassed, onPass }) {
	const [hovered, setHovered] = useState(false);
	const meshRef = useRef();

	useFrame((state) => {
		if (meshRef.current && !isPassed) {
			// Pulsing animation for unpassed waypoints
			const t = state.clock.elapsedTime;
			meshRef.current.scale.setScalar(1 + Math.sin(t * 2) * 0.1);
		}
	});

	const handleClick = () => {
		if (!isPassed) {
			onPass();
		}
	};

	return (
		<group position={position}>
			<mesh
				ref={meshRef}
				position={[0, 0.05, 0]}
				onClick={handleClick}
				onPointerOver={() => setHovered(true)}
				onPointerOut={() => setHovered(false)}
			>
				<sphereGeometry args={[0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
				<meshStandardMaterial
					color={isPassed ? "#00CC44" : hovered ? "#FFD700" : "#FF6600"}
					emissive={isPassed ? "#00CC44" : "#FF6600"}
					emissiveIntensity={isPassed ? 0.5 : 0.3}
					transparent
					opacity={isPassed ? 0.8 : 0.6}
				/>
			</mesh>

			{/* Inner ring at base */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
				<ringGeometry args={[0.4, 0.48, 32]} />
				<meshStandardMaterial
					color={isPassed ? "#00FF00" : "#FFFFFF"}
					emissive={isPassed ? "#00FF00" : "#FFFFFF"}
					emissiveIntensity={0.3}
				/>
			</mesh>

			{/* Waypoint label */}
			<Html position={[0, 1.2, 0]} center>
				<div
					style={{
						background: isPassed
							? "rgba(0, 204, 68, 0.9)"
							: "rgba(255, 102, 0, 0.9)",
						color: "white",
						padding: "8px 16px",
						borderRadius: "8px",
						fontSize: "14px",
						fontWeight: "bold",
						textAlign: "center",
						boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
						pointerEvents: "none",
						whiteSpace: "nowrap",
					}}
				>
					{id === "Exit" ? "🚪 ВЫХОД" : `Точка ${id}`}
					{isPassed && " ✓"}
				</div>
			</Html>

			{hovered && !isPassed && (
				<Html position={[0, 1.5, 0]} center>
					<div
						style={{
							pointerEvents: "none",
							background: "rgba(0, 0, 0, 0.85)",
							color: "white",
							padding: "10px 15px",
							borderRadius: "8px",
							fontSize: "12px",
							whiteSpace: "nowrap",
						}}
					>
						Нажмите для подтверждения
					</div>
				</Html>
			)}
		</group>
	);
}

function EvacuationDoor({ position, rotation }) {
	return (
		<group position={position} rotation={rotation}>
			{/* Door frame */}
			<mesh>
				<boxGeometry args={[1.5, 2.5, 0.2]} />
				<meshStandardMaterial color="#444" metalness={0.7} roughness={0.3} />
			</mesh>

			{/* Door */}
			<mesh position={[0, 0, 0.1]}>
				<boxGeometry args={[1.2, 2.2, 0.1]} />
				<meshStandardMaterial
					color="#228B22"
					emissive="#00FF00"
					emissiveIntensity={0.3}
				/>
			</mesh>

			{/* EXIT sign above door */}
			<mesh position={[0, 1.5, 0.2]}>
				<boxGeometry args={[0.8, 0.25, 0.05]} />
				<meshStandardMaterial
					color="#003300"
					emissive="#00FF00"
					emissiveIntensity={0.8}
				/>
			</mesh>

			<Html position={[0, 1.8, 0.3]} center>
				<div
					style={{
						color: "#00FF00",
						fontSize: "16px",
						fontWeight: "bold",
						textShadow: "0 0 10px #00FF00",
						fontFamily: "Arial",
						whiteSpace: "nowrap",
					}}
				>
					ВЫХОД
				</div>
			</Html>

			{/* Arrow pointing to door */}
			<mesh position={[1, 1, 0]} rotation={[0, 0, -Math.PI / 4]}>
				<coneGeometry args={[0.15, 0.3, 3]} />
				<meshStandardMaterial
					color="#00FF00"
					emissive="#00FF00"
					emissiveIntensity={0.8}
				/>
			</mesh>
		</group>
	);
}
