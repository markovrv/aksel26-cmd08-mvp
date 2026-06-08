import { useRef, useState, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Html } from "@react-three/drei";
import * as THREE from "three";
import { useGameStore } from "../stores/gameStore";
import FireEffect from "../components/FireEffect";
import EvacuationRoute from "../components/EvacuationRoute";

// Navigation points: the camera will smoothly move to look at these targets
const NAV_POINTS = [
	{
		id: "center",
		label: "Центр цеха",
		position: [0, 1.0, 0],
		cameraPos: [0, 1.6, 6],
	},
	{
		id: "machines",
		label: "Станки",
		position: [4, 1.0, 0],
		cameraPos: [4, 1.6, 6],
	},
	{
		id: "controls",
		label: "Пульт и кнопки",
		position: [-6.5, 1.0, 0],
		cameraPos: [-6, 1.6, 3],
	},
	{
		id: "extinguisher",
		label: "Огнетушитель",
		position: [-6.5, 1.0, -3],
		cameraPos: [-6, 1.6, -3],
	},
];

export default function Workshop() {
	const phase = useGameStore((s) => s.phase);
	const setPhase = useGameStore((s) => s.setPhase);
	const fireActive = useGameStore((s) => s.fireActive);
	const startFire = useGameStore((s) => s.startFire);
	const alarmTriggered = useGameStore((s) => s.alarmTriggered);
	const fireExtinguished = useGameStore((s) => s.fireExtinguished);

	const controlsRef = useRef();
	const [targetPos, setTargetPos] = useState(new THREE.Vector3(0, 1.6, 6));
	const [lookAtPos, setLookAtPos] = useState(new THREE.Vector3(0, 1, 0));
	const isMoving = useRef(false);
	const animationProgress = useRef(0);
	const startCamPos = useRef(new THREE.Vector3());
	const endCamPos = useRef(new THREE.Vector3());
	const startLookAt = useRef(new THREE.Vector3());
	const endLookAt = useRef(new THREE.Vector3());

	// Trigger fire after delay
	useEffect(() => {
		if (phase === 2) {
			const timer = setTimeout(() => {
				startFire();
				setPhase(3);
			}, 5000);
			return () => clearTimeout(timer);
		}
	}, [phase, startFire, setPhase]);

	const moveTo = (point) => {
		if (isMoving.current) return;
		const camPos = new THREE.Vector3(...point.cameraPos);
		const lookAt = new THREE.Vector3(...point.position);

		startCamPos.current.copy(targetPos);
		endCamPos.current.copy(camPos);
		startLookAt.current.copy(lookAtPos);
		endLookAt.current.copy(lookAt);

		isMoving.current = true;
		animationProgress.current = 0;
	};

	// Smooth camera animation
	useFrame((_, delta) => {
		if (isMoving.current) {
			animationProgress.current += delta * 2.5;
			const t = Math.min(animationProgress.current, 1);
			// Smooth ease in-out
			const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;

			const newCam = new THREE.Vector3().lerpVectors(
				startCamPos.current,
				endCamPos.current,
				eased,
			);
			const newLook = new THREE.Vector3().lerpVectors(
				startLookAt.current,
				endLookAt.current,
				eased,
			);

			setTargetPos(newCam);
			setLookAtPos(newLook);

			if (t >= 1) {
				isMoving.current = false;
				setTargetPos(endCamPos.current.clone());
				setLookAtPos(endLookAt.current.clone());
			}
		}
	});

	return (
		<>
			<PerspectiveCamera makeDefault position={targetPos.toArray()} fov={60} />
			<OrbitControls
				ref={controlsRef}
				enablePan={true}
				enableZoom={true}
				minDistance={2}
				maxDistance={12}
				minPolarAngle={Math.PI / 6}
				maxPolarAngle={Math.PI / 2.0}
				target={lookAtPos}
			/>

			{/* Navigation markers on the floor */}
			<NavigationPoints
				points={NAV_POINTS}
				onClick={moveTo}
				isMoving={isMoving.current}
			/>

			{/* Lighting */}
			<ambientLight intensity={0.3} color="#f0f8ff" />
			<directionalLight
				position={[10, 15, 10]}
				intensity={0.6}
				color="#fff5e6"
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-far={50}
				shadow-camera-left={-20}
				shadow-camera-right={20}
				shadow-camera-top={20}
				shadow-camera-bottom={-20}
			/>

			{/* Industrial ceiling lights */}
			<IndustrialLights />

			{/* Workshop floor */}
			<WorkshopFloor />

			{/* Walls */}
			<WorkshopWalls />

			{/* Production equipment - lathes */}
			<Lathe position={[4, 0, -3]} rotation={[0, -Math.PI / 2, 0]} />
			<Lathe position={[4, 0, 0]} rotation={[0, -Math.PI / 2, 0]} />
			<Lathe position={[4, 0, 3]} rotation={[0, -Math.PI / 2, 0]} />

			{/* Fire control panel on left wall */}
			<FireControlPanel position={[-7.85, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} />

			{/* Emergency stop button on left wall */}
			<EmergencyStopButton position={[-7.85, 1.2, -1.5]} rotation={[0, Math.PI / 2, 0]} />

			{/* Fire extinguisher on left wall */}
			<FireExtinguisher position={[-7.85, 0.6, -3]} rotation={[0, Math.PI / 2, 0]} />

			{/* Cable trays on ceiling */}
			<CableTray position={[0, 4.5, 0]} />

			{/* Ventilation ducts */}
			<Ventilation position={[0, 4.2, 0]} />

			{/* Fire effects */}
			{fireActive && !fireExtinguished && <FireEffect position={[3.8, 1, 0]} />}

			{/* Exit signs */}
			<ExitSign position={[-7, 2.5, 4]} />
			<ExitSign position={[-7, 2.5, -4]} />

			{/* Evacuation route markers */}
			{alarmTriggered && <EvacuationRoute />}
		</>
	);
}

function NavigationPoints({ points, onClick, isMoving }) {
	return (
		<group>
			{points.map((point) => (
				<NavPoint
					key={point.id}
					point={point}
					onClick={onClick}
					isMoving={isMoving}
				/>
			))}
		</group>
	);
}

function NavPoint({ point, onClick, isMoving }) {
	const [hovered, setHovered] = useState(false);
	const meshRef = useRef();
	const ringRef = useRef();

	useFrame((state) => {
		if (meshRef.current) {
			const t = state.clock.elapsedTime;
			meshRef.current.material.opacity = 0.5 + Math.sin(t * 2 + 1) * 0.2;
		}
		if (ringRef.current) {
			const t = state.clock.elapsedTime;
			ringRef.current.rotation.z = t * 0.5;
		}
	});

	return (
		<group>
			{/* Floor marker - pulsing disc */}
			<mesh
				ref={meshRef}
				position={[point.position[0], 0.05, point.position[2]]}
				rotation={[-Math.PI / 2, 0, 0]}
				onClick={(e) => {
					e.stopPropagation();
					if (!isMoving) onClick(point);
				}}
				onPointerOver={(e) => {
					e.stopPropagation();
					setHovered(true);
				}}
				onPointerOut={() => setHovered(false)}
			>
				<circleGeometry args={[0.4, 24]} />
				<meshStandardMaterial
					color={hovered ? "#FFD700" : "#4488FF"}
					emissive={hovered ? "#FFD700" : "#4488FF"}
					emissiveIntensity={hovered ? 0.8 : 0.3}
					transparent
					opacity={0.6}
				/>
			</mesh>

			{/* Rotating ring */}
			<mesh
				ref={ringRef}
				position={[point.position[0], 0.06, point.position[2]]}
				rotation={[-Math.PI / 2, 0, 0]}
			>
				<ringGeometry args={[0.35, 0.45, 24]} />
				<meshStandardMaterial
					color="#88BBFF"
					emissive="#88BBFF"
					emissiveIntensity={0.2}
					transparent
					opacity={0.4}
				/>
			</mesh>

			{/* Label */}
			<Html
				position={[point.position[0], 0.1, point.position[2] + 0.5]}
				center
			>
				<div
					style={{
						background: hovered
							? "rgba(255, 215, 0, 0.9)"
							: "rgba(68, 136, 255, 0.85)",
						color: "white",
						padding: "4px 10px",
						borderRadius: "6px",
						fontSize: "11px",
						fontWeight: "bold",
						textAlign: "center",
						boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
						pointerEvents: "none",
						whiteSpace: "nowrap",
						transition: "all 0.2s",
						transform: hovered ? "scale(1.1)" : "scale(1)",
					}}
				>
					{point.label}
				</div>
			</Html>
		</group>
	);
}

function IndustrialLights() {
	const lights = [];
	for (let z = -6; z <= 6; z += 4) {
		for (let x = -10; x <= 10; x += 6) {
			lights.push(
				<group key={`${x}-${z}`} position={[x, 5, z]}>
					{/* Light fixture */}
					<mesh>
						<boxGeometry args={[1.5, 0.1, 0.4]} />
						<meshStandardMaterial
							color="#444"
							metalness={0.7}
							roughness={0.3}
						/>
					</mesh>
					{/* Light tube */}
					<mesh position={[0, -0.08, 0]}>
						<boxGeometry args={[1.3, 0.05, 0.3]} />
						<meshStandardMaterial
							color="#fff"
							emissive="#fff"
							emissiveIntensity={0.6}
						/>
					</mesh>
					<pointLight
						position={[0, -0.5, 0]}
						intensity={0.4}
						color="#fffaf0"
						distance={8}
						decay={2}
					/>
				</group>,
			);
		}
	}
	return <group>{lights}</group>;
}

function WorkshopFloor() {
	return (
		<group>
			{/* Main concrete floor */}
			<mesh
				rotation={[-Math.PI / 2, 0, 0]}
				position={[0, 0.02, 0]}
				receiveShadow
			>
				<planeGeometry args={[30, 20]} />
				<meshStandardMaterial color="#555" roughness={0.9} metalness={0.05} />
			</mesh>

			{/* Yellow pedestrian walkway lines */}
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5, 0.03, 0]}>
				<planeGeometry args={[0.15, 18]} />
				<meshStandardMaterial color="#FFB000" roughness={0.8} />
			</mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
				<planeGeometry args={[0.15, 18]} />
				<meshStandardMaterial color="#FFB000" roughness={0.8} />
			</mesh>

			{/* Oil stains near machines */}
			{[
				{ x: 3.5, z: -4, rot: 0.3, size: 0.5 },
				{ x: 3.5, z: 0, rot: -0.2, size: 0.6 },
				{ x: 3.5, z: 4, rot: 0.5, size: 0.45 },
			].map((stain, i) => (
				<mesh
					key={i}
					rotation={[-Math.PI / 2, 0, stain.rot]}
					position={[stain.x, 0.04, stain.z]}
				>
					<circleGeometry args={[stain.size, 16]} />
					<meshStandardMaterial
						color="#222"
						transparent
						opacity={0.6}
						roughness={0.3}
					/>
				</mesh>
			))}
		</group>
	);
}

function WorkshopWalls() {
	return (
		<group>
			{/* Back wall */}
			<mesh position={[0, 3, -8]} receiveShadow>
				<boxGeometry args={[30, 8, 0.3]} />
				<meshStandardMaterial color="#8B8682" roughness={0.95} />
			</mesh>

			{/* Front wall with windows */}
			<mesh position={[0, 2, 8]} receiveShadow>
				<boxGeometry args={[30, 2.5, 0.3]} />
				<meshStandardMaterial color="#8B8682" roughness={0.95} />
			</mesh>

			{/* Windows */}
			{[-8, -2, 4, 10].map((x, i) => (
				<mesh key={i} position={[x, 4.5, 7.95]}>
					<boxGeometry args={[4, 3, 0.1]} />
					<meshStandardMaterial
						color="#87CEEB"
						transparent
						opacity={0.4}
						metalness={0.1}
						roughness={0.1}
					/>
				</mesh>
			))}

			{/* Left wall */}
			<mesh position={[-8, 3, 0]} receiveShadow>
				<boxGeometry args={[0.3, 8, 16]} />
				<meshStandardMaterial color="#8B8682" roughness={0.95} />
			</mesh>

			{/* Right wall */}
			<mesh position={[8, 3, 0]} receiveShadow>
				<boxGeometry args={[0.3, 8, 16]} />
				<meshStandardMaterial color="#8B8682" roughness={0.95} />
			</mesh>

			{/* Ceiling structure */}
			<mesh position={[0, 5.5, 0]}>
				<boxGeometry args={[16, 0.3, 16]} />
				<meshStandardMaterial color="#555" metalness={0.7} roughness={0.4} />
			</mesh>

			{/* Roof beams */}
			{[-6, -2, 2, 6].map((x, i) => (
				<mesh key={i} position={[x, 5, 0]}>
					<boxGeometry args={[0.3, 0.5, 16]} />
					<meshStandardMaterial color="#444" metalness={0.8} roughness={0.3} />
				</mesh>
			))}
		</group>
	);
}

function Lathe({ position, rotation }) {
	return (
		<group position={position} rotation={rotation}>
			{/* Main body */}
			<mesh castShadow receiveShadow>
				<boxGeometry args={[0.8, 1.2, 2.5]} />
				<meshStandardMaterial color="#5A6B4A" roughness={0.7} metalness={0.3} />
			</mesh>

			{/* Bed */}
			<mesh position={[0, -0.7, 0]} castShadow>
				<boxGeometry args={[0.6, 0.15, 3]} />
				<meshStandardMaterial color="#333" metalness={0.8} roughness={0.2} />
			</mesh>

			{/* Headstock */}
			<mesh position={[0, 0, -1]} castShadow>
				<boxGeometry args={[0.7, 0.8, 0.5]} />
				<meshStandardMaterial color="#4A5A3A" roughness={0.6} metalness={0.4} />
			</mesh>

			{/* Chuck */}
			<mesh position={[0, 0.1, -1.35]} castShadow>
				<cylinderGeometry args={[0.25, 0.25, 0.15, 32]} />
				<meshStandardMaterial color="#888" metalness={0.9} roughness={0.1} />
			</mesh>

			{/* Tailstock */}
			<mesh position={[0, 0.1, 1.1]} castShadow>
				<boxGeometry args={[0.4, 0.5, 0.3]} />
				<meshStandardMaterial color="#4A5A3A" roughness={0.6} metalness={0.4} />
			</mesh>

			{/* Control panel */}
			<mesh position={[0.45, 0.3, 0]} castShadow>
				<boxGeometry args={[0.05, 0.4, 0.8]} />
				<meshStandardMaterial color="#333" roughness={0.8} />
			</mesh>

			{/* Panel buttons */}
			{[0.1, 0, -0.1].map((z, i) => (
				<mesh key={i} position={[0.48, 0.3, z]}>
					<sphereGeometry args={[0.03, 16, 16]} />
					<meshStandardMaterial
						color={i === 0 ? "#ff0000" : i === 1 ? "#00ff00" : "#ffff00"}
						emissive={i === 0 ? "#ff0000" : i === 1 ? "#00ff00" : "#ffff00"}
						emissiveIntensity={0.3}
					/>
				</mesh>
			))}

			{/* Tool holder */}
			<mesh position={[0, 0.6, 0]} castShadow>
				<boxGeometry args={[0.15, 0.3, 0.8]} />
				<meshStandardMaterial color="#666" metalness={0.8} roughness={0.2} />
			</mesh>
		</group>
	);
}

function FireControlPanel({ position, rotation }) {
	const alarmTriggered = useGameStore((s) => s.alarmTriggered);
	const triggerAlarm = useGameStore((s) => s.triggerAlarm);
	const [hovered, setHovered] = useState(false);
	const [glassBroken, setGlassBroken] = useState(false);
	const meshRef = useRef();

	// Pulsing animation for glass
	useFrame((state) => {
		if (meshRef.current && !glassBroken) {
			const t = state.clock.elapsedTime;
			meshRef.current.material.emissiveIntensity = 0.3 + Math.sin(t * 4) * 0.2;
		}
	});

	const handleBreakGlass = () => {
		if (!glassBroken) {
			setGlassBroken(true);
			triggerAlarm();
		}
	};

	return (
		<group position={position} rotation={rotation}>
			{/* Panel housing */}
			<mesh castShadow>
				<boxGeometry args={[0.3, 0.4, 0.15]} />
				<meshStandardMaterial color="#CC0000" roughness={0.7} metalness={0.3} />
			</mesh>

			{/* Glass cover (breakable) */}
			{!glassBroken && (
				<mesh
					ref={meshRef}
					position={[0, 0, 0.08]}
					onClick={handleBreakGlass}
					onPointerOver={() => setHovered(true)}
					onPointerOut={() => setHovered(false)}
				>
					<boxGeometry args={[0.2, 0.15, 0.02]} />
					<meshStandardMaterial
						color="#aaddff"
						transparent
						opacity={0.5}
						emissive={hovered ? "#ffaa00" : "#ff4444"}
						emissiveIntensity={0.3}
					/>
				</mesh>
			)}

			{/* Alarm button (revealed after glass break) */}
			{glassBroken && !alarmTriggered && (
				<mesh
					position={[0, 0, 0.08]}
					onClick={() => {
						if (!alarmTriggered) {
							triggerAlarm();
						}
					}}
					onPointerOver={() => setHovered(true)}
					onPointerOut={() => setHovered(false)}
				>
					<cylinderGeometry args={[0.06, 0.06, 0.03, 32]} />
					<meshStandardMaterial
						color="#ff0000"
						emissive={hovered ? "#ff0000" : "#880000"}
						emissiveIntensity={hovered ? 1 : 0.5}
					/>
				</mesh>
			)}

			{/* Label */}
			<Html position={[0, 0.28, 0.08]} center>
				<div
					style={{
						color: "white",
						fontSize: "8px",
						fontWeight: "bold",
						textAlign: "center",
						textShadow: "0 0 2px black",
						whiteSpace: "nowrap",
					}}
				>
					{!glassBroken
						? "🔔 РАЗБЕЙТЕ"
						: !alarmTriggered
							? "⚠️ НАЖМИТЕ"
							: "✓ ТРЕВОГА"}
				</div>
			</Html>

			{/* Hover hint */}
			{hovered && (
				<Html position={[0, -0.35, 0.1]} center>
					<div
						style={{
							background: "rgba(0,0,0,0.85)",
							color: "white",
							padding: "8px 12px",
							borderRadius: "8px",
							fontSize: "11px",
							whiteSpace: "nowrap",
							textAlign: "center",
						}}
					>
						{!glassBroken
							? "1. Разбить стекло"
							: !alarmTriggered
								? "2. Нажать кнопку"
								: "Тревога активна"}
					</div>
				</Html>
			)}

			{/* Alarm lights when triggered */}
			{alarmTriggered && <AlarmLight position={[0.08, 0.15, 0.08]} />}
			{alarmTriggered && <AlarmLight position={[-0.08, 0.15, 0.08]} />}
		</group>
	);
}

function AlarmLight({ position }) {
	const lightRef = useRef();

	useFrame((state) => {
		if (lightRef.current) {
			const t = state.clock.elapsedTime;
			lightRef.current.intensity = 0.5 + Math.sin(t * 8) * 0.5;
		}
	});

	return (
		<group position={position}>
			<mesh>
				<sphereGeometry args={[0.03, 16, 16]} />
				<meshStandardMaterial
					color="#ff0000"
					emissive="#ff0000"
					emissiveIntensity={1}
				/>
			</mesh>
			<pointLight ref={lightRef} color="#ff0000" intensity={1} distance={3} />
		</group>
	);
}

function EmergencyStopButton({ position, rotation }) {
	const estopPressed = useGameStore((s) => s.estopPressed);
	const pressEstop = useGameStore((s) => s.pressEstop);
	const alarmTriggered = useGameStore((s) => s.alarmTriggered);
	const [hovered, setHovered] = useState(false);
	const meshRef = useRef();

	useFrame((state) => {
		if (meshRef.current && !estopPressed) {
			const t = state.clock.elapsedTime;
			meshRef.current.scale.setScalar(1 + Math.sin(t * 3) * 0.02);
		}
	});

	const handleClick = () => {
		if (!estopPressed) {
			pressEstop();
		}
	};

	return (
		<group position={position} rotation={rotation}>
			{/* Button housing */}
			<mesh castShadow>
				<cylinderGeometry args={[0.12, 0.12, 0.08, 32]} />
				<meshStandardMaterial color="#333" metalness={0.7} roughness={0.3} />
			</mesh>

			{/* Yellow background ring */}
			<mesh position={[0, 0.05, 0]}>
				<cylinderGeometry args={[0.1, 0.1, 0.02, 32]} />
				<meshStandardMaterial
					color="#FFCC00"
					emissive="#FFCC00"
					emissiveIntensity={estopPressed ? 0 : hovered ? 0.5 : 0.2}
				/>
			</mesh>

			{/* Red mushroom head */}
			<mesh
				ref={meshRef}
				position={[0, 0.08, 0]}
				onClick={handleClick}
				onPointerOver={() => setHovered(true)}
				onPointerOut={() => setHovered(false)}
			>
				<cylinderGeometry args={[0.06, 0.08, 0.05, 32]} />
				<meshStandardMaterial
					color={estopPressed ? "#880000" : "#CC0000"}
					emissive={estopPressed ? "#880000" : hovered ? "#FF0000" : "#660000"}
					emissiveIntensity={estopPressed ? 0 : 0.5}
				/>
			</mesh>

			{/* Label */}
			<Html position={[0, 0.15, 0]} center>
				<div
					style={{
						color: estopPressed ? "#880000" : "#CC0000",
						fontSize: "7px",
						fontWeight: "bold",
						textAlign: "center",
						background: "rgba(0,0,0,0.7)",
						padding: "2px 4px",
						borderRadius: "3px",
						whiteSpace: "nowrap",
					}}
				>
					{estopPressed ? "✓ ОСТАНОВ" : "⚠️ АВАРИЙН."}
				</div>
			</Html>

			{/* Hover hint */}
			{hovered && (
				<Html position={[0, 0.25, 0]} center>
					<div
						style={{
							background: "rgba(0,0,0,0.85)",
							color: "white",
							padding: "8px 12px",
							borderRadius: "8px",
							fontSize: "11px",
							whiteSpace: "nowrap",
							textAlign: "center",
						}}
					>
						{estopPressed
							? "Аварийная остановка нажата"
							: alarmTriggered
								? "3. Нажать аварийную остановку"
								: "Сначала включите тревогу"}
					</div>
				</Html>
			)}
		</group>
	);
}

function FireExtinguisher({ position, rotation }) {
	const fireActive = useGameStore((s) => s.fireActive);
	const fireExtinguished = useGameStore((s) => s.fireExtinguished);
	const extinguishFire = useGameStore((s) => s.extinguishFire);
	const setFireIntensity = useGameStore((s) => s.setFireIntensity);
	const fireIntensity = useGameStore((s) => s.fireIntensity);
	const takeExtinguisher = useGameStore((s) => s.takeExtinguisher);
	const extinguisherTaken = useGameStore((s) => s.extinguisherTaken);
	const [hovered, setHovered] = useState(false);
	const [isHolding, setIsHolding] = useState(false);
	const [isSpraying, setIsSpraying] = useState(false);
	const meshRef = useRef();
	const sprayRef = useRef();

	// Check if extinguisher is pointing at fire and extinguish
	useFrame(() => {
		if (isHolding && fireActive && !fireExtinguished) {
			if (fireIntensity > 0) {
				const newIntensity = fireIntensity - 0.004;
				setFireIntensity(newIntensity);
				if (newIntensity <= 0) {
					extinguishFire();
					setIsSpraying(false);
					setIsHolding(false);
				}
			}
		}
	});

	const handleClick = () => {
		if (fireExtinguished) return;

		if (!extinguisherTaken) {
			takeExtinguisher();
		}

		if (fireActive && !fireExtinguished) {
			setIsHolding(!isHolding);
			setIsSpraying(!isSpraying);
		}
	};

	return (
		<group position={position} rotation={rotation}>
			{/* Fire extinguisher body */}
			<mesh
				ref={meshRef}
				onClick={handleClick}
				onPointerOver={() => setHovered(true)}
				onPointerOut={() => setHovered(false)}
				castShadow
			>
				<cylinderGeometry args={[0.06, 0.07, 0.4, 16]} />
				<meshStandardMaterial
					color={
						isHolding
							? "#ff4444"
							: extinguisherTaken
								? "#dd0000"
								: hovered
									? "#ff6666"
									: "#CC0000"
					}
					roughness={0.6}
					metalness={0.3}
				/>
			</mesh>

			{/* Top cap */}
			<mesh position={[0, 0.22, 0]} castShadow>
				<cylinderGeometry args={[0.05, 0.06, 0.06, 16]} />
				<meshStandardMaterial color="#333" metalness={0.9} roughness={0.1} />
			</mesh>

			{/* Handle */}
			<mesh position={[0.05, 0.2, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
				<boxGeometry args={[0.08, 0.02, 0.03]} />
				<meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} />
			</mesh>

			{/* Hose */}
			<mesh position={[0, 0.1, 0.08]} rotation={[Math.PI / 6, 0, 0]} castShadow>
				<cylinderGeometry args={[0.015, 0.015, 0.2, 8]} />
				<meshStandardMaterial color="#333" roughness={0.8} />
			</mesh>

			{/* Nozzle */}
			<mesh position={[0, 0.2, 0.15]} rotation={[Math.PI / 6, 0, 0]} castShadow>
				<cylinderGeometry args={[0.02, 0.015, 0.08, 8]} />
				<meshStandardMaterial color="#888" metalness={0.9} roughness={0.1} />
			</mesh>

			{/* Label */}
			<Html position={[0, 0, 0.08]} center>
				<div
					style={{
						color: "#FFD700",
						fontSize: "6px",
						fontWeight: "bold",
						textAlign: "center",
						whiteSpace: "nowrap",
					}}
				>
					ОП-5
				</div>
			</Html>

			{/* Spray effect */}
			{isSpraying && fireActive && !fireExtinguished && (
				<group position={[0, 0.22, 0.2]}>
					<mesh ref={sprayRef}>
						<coneGeometry args={[0.15, 0.5, 8]} />
						<meshStandardMaterial color="#ffffff" transparent opacity={0.6} />
					</mesh>
					<mesh position={[0, -0.1, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
						<circleGeometry args={[0.3, 16]} />
						<meshStandardMaterial color="#aaddff" transparent opacity={0.4} />
					</mesh>
				</group>
			)}

			{/* Hover hint */}
			{hovered && (
				<Html position={[0, 0.5, 0]} center>
					<div
						style={{
							background: "rgba(0,0,0,0.85)",
							color: "white",
							padding: "8px 12px",
							borderRadius: "8px",
							fontSize: "11px",
							whiteSpace: "nowrap",
							textAlign: "center",
						}}
					>
						{fireExtinguished
							? "Пожар потушен"
							: !extinguisherTaken
								? "Взять огнетушитель"
								: isHolding
									? "4. Направьте на огонь"
									: "Нажать для тушения"}
					</div>
				</Html>
			)}
		</group>
	);
}

function CableTray({ position }) {
	return (
		<group position={position}>
			{/* Main tray */}
			<mesh>
				<boxGeometry args={[20, 0.05, 0.4]} />
				<meshStandardMaterial color="#FF6600" roughness={0.7} metalness={0.3} />
			</mesh>

			{/* Cables inside */}
			{[-0.1, 0, 0.1].map((x, i) => (
				<mesh key={i} position={[0, 0.03, x]}>
					<cylinderGeometry
						args={[0.02, 0.02, 19, 8]}
						rotation={[0, 0, Math.PI / 2]}
					/>
					<meshStandardMaterial color="#111" roughness={0.9} />
				</mesh>
			))}

			{/* Warning label */}
			<Html position={[0, 0.08, 0]} center>
				<div
					style={{
						color: "#FF6600",
						fontSize: "8px",
						fontWeight: "bold",
						background: "rgba(0,0,0,0.7)",
						padding: "2px 5px",
						borderRadius: "3px",
					}}
				>
					380V
				</div>
			</Html>
		</group>
	);
}

function Ventilation({ position }) {
	return (
		<group position={position}>
			{/* Main duct */}
			<mesh>
				<cylinderGeometry
					args={[0.25, 0.25, 18, 16]}
					rotation={[0, 0, Math.PI / 2]}
				/>
				<meshStandardMaterial color="#A0A0A0" metalness={0.8} roughness={0.2} />
			</mesh>

			{/* Vent grilles */}
			{[-6, -3, 0, 3, 6].map((x, i) => (
				<mesh key={i} position={[x, 0.28, 0]}>
					<boxGeometry args={[0.5, 0.02, 0.5]} />
					<meshStandardMaterial color="#666" metalness={0.7} roughness={0.3} />
				</mesh>
			))}
		</group>
	);
}

function ExitSign({ position }) {
	return (
		<group position={position}>
			{/* Sign background */}
			<mesh>
				<boxGeometry args={[0.5, 0.15, 0.05]} />
				<meshStandardMaterial
					color="#003300"
					emissive="#00FF00"
					emissiveIntensity={0.5}
				/>
			</mesh>

			{/* EXIT text */}
			<Html position={[0, 0, 0.03]} center>
				<div
					style={{
						color: "#00FF00",
						fontSize: "14px",
						fontWeight: "bold",
						textShadow: "0 0 5px #00FF00",
						fontFamily: "Arial",
					}}
				>
					ВЫХОД
				</div>
			</Html>
		</group>
	);
}