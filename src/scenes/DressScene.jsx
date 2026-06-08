import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { useGameStore } from "../stores/gameStore";

const LOCKER_COLOR = "#6B7B5E";

export function DressScene() {
	return (
		<group>
			<Lockers />
			<SafetyPoster />
			<SafetyGear />
			<ExitDoor />
		</group>
	);
}

function Lockers() {
	return (
		<group>
			{[...Array(8)].map((_, i) => (
				<group key={i} position={[-3.5, 0, -2.5 + i * 0.7]}>
					<mesh castShadow receiveShadow>
						<boxGeometry args={[0.45, 1.9, 0.4]} />
						<meshStandardMaterial
							color={LOCKER_COLOR}
							roughness={0.6}
							metalness={0.4}
						/>
					</mesh>
					<mesh position={[0, 0, 0.201]}>
						<boxGeometry args={[0.005, 1.85, 0.01]} />
						<meshStandardMaterial color="#444" />
					</mesh>
					<mesh position={[0.12, 0, 0.22]}>
						<boxGeometry args={[0.03, 0.08, 0.02]} />
						<meshStandardMaterial
							color="#888"
							metalness={0.8}
							roughness={0.2}
						/>
					</mesh>
				</group>
			))}
		</group>
	);
}

function SafetyPoster() {
	return (
		<group position={[0, 1.8, -2.95]}>
			<mesh>
				<boxGeometry args={[0.85, 0.65, 0.03]} />
				<meshStandardMaterial color="#444" metalness={0.6} roughness={0.3} />
			</mesh>
			<mesh position={[0, 0, 0.02]}>
				<boxGeometry args={[0.75, 0.55, 0.01]} />
				<meshStandardMaterial color="#fff" />
			</mesh>
		</group>
	);
}

function SafetyGear() {
	return (
		<group position={[0, 0.5, 0]}>
			<mesh castShadow receiveShadow>
				<boxGeometry args={[2, 0.08, 0.6]} />
				<meshStandardMaterial color="#8B4513" roughness={0.8} />
			</mesh>
			{[...Array(4)].map((_, i) => (
				<mesh
					key={i}
					position={[i === 0 || i === 2 ? -0.8 : 0.8, -0.2, i < 2 ? -0.3 : 0.2]}
					castShadow
				>
					<boxGeometry args={[0.05, 0.4, 0.05]} />
					<meshStandardMaterial color="#555" metalness={0.7} roughness={0.3} />
				</mesh>
			))}
			<SafetyHelmet position={[-0.5, 0.15, 0]} />
			<SafetyGlasses position={[0, 0.15, 0]} />
			<SafetyGloves position={[0.5, 0.15, 0]} />
			<SafetyShoes position={[1.0, 0.15, 0]} />
		</group>
	);
}

function SafetyHelmet({ position }) {
	const meshRef = useRef();
	const inventory = useGameStore((s) => s.inventory);
	const equipItem = useGameStore((s) => s.equipItem);
	const updateActionTime = useGameStore((s) => s.updateActionTime);
	const [hovered, setHovered] = useState(false);

	useFrame((state) => {
		if (meshRef.current && hovered && !inventory.helmet) {
			meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
		}
	});

	const handleClick = () => {
		if (!inventory.helmet) {
			equipItem("helmet");
			updateActionTime();
		}
	};

	if (inventory.helmet) return null;

	return (
		<group position={position}>
			<mesh
				ref={meshRef}
				onClick={handleClick}
				onPointerOver={() => setHovered(true)}
				onPointerOut={() => setHovered(false)}
				castShadow
			>
				<sphereGeometry args={[0.12, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
				<meshStandardMaterial
					color={hovered ? "#FFD700" : "#FFFF00"}
					roughness={0.4}
					metalness={0.2}
				/>
			</mesh>
			<mesh position={[0, -0.02, 0]} castShadow>
				<cylinderGeometry args={[0.14, 0.13, 0.02, 16]} />
				<meshStandardMaterial color="#FFD700" roughness={0.4} metalness={0.2} />
			</mesh>
			{hovered && (
				<Html position={[0, 0.3, 0]} center>
					<div
						style={{
							background: "rgba(0,0,0,0.8)",
							color: "white",
							padding: "8px 16px",
							borderRadius: "8px",
							fontSize: "14px",
							whiteSpace: "nowrap",
						}}
					>
						Нажмите для каски
					</div>
				</Html>
			)}
		</group>
	);
}

function SafetyGlasses({ position }) {
	const inventory = useGameStore((s) => s.inventory);
	const equipItem = useGameStore((s) => s.equipItem);
	const updateActionTime = useGameStore((s) => s.updateActionTime);
	const [hovered, setHovered] = useState(false);
	const groupRef = useRef();

	useFrame((state) => {
		if (groupRef.current && hovered && !inventory.glasses) {
			groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
		}
	});

	const handleClick = () => {
		if (!inventory.glasses) {
			equipItem("glasses");
			updateActionTime();
		}
	};

	if (inventory.glasses) return null;

	return (
		<group ref={groupRef} position={position}>
			<group onClick={handleClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
				{/* Frame - front bar */}
				<mesh position={[0, 0, 0]}>
					<boxGeometry args={[0.16, 0.02, 0.02]} />
					<meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} />
				</mesh>
				{/* Left lens */}
				<mesh position={[-0.04, 0, 0.01]}>
					<cylinderGeometry args={[0.025, 0.025, 0.005, 16]} />
					<meshStandardMaterial color={hovered ? "#88CCFF" : "#4488CC"} transparent opacity={0.7} />
				</mesh>
				{/* Right lens */}
				<mesh position={[0.04, 0, 0.01]}>
					<cylinderGeometry args={[0.025, 0.025, 0.005, 16]} />
					<meshStandardMaterial color={hovered ? "#88CCFF" : "#4488CC"} transparent opacity={0.7} />
				</mesh>
				{/* Left arm */}
				<mesh position={[-0.08, 0, -0.01]} rotation={[0, 0, Math.PI / 6]}>
					<boxGeometry args={[0.06, 0.01, 0.01]} />
					<meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} />
				</mesh>
				{/* Right arm */}
				<mesh position={[0.08, 0, -0.01]} rotation={[0, 0, -Math.PI / 6]}>
					<boxGeometry args={[0.06, 0.01, 0.01]} />
					<meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} />
				</mesh>
				{/* Nose bridge */}
				<mesh position={[0, -0.01, 0.01]}>
					<boxGeometry args={[0.02, 0.015, 0.01]} />
					<meshStandardMaterial color="#222" metalness={0.5} roughness={0.3} />
				</mesh>
			</group>
			{hovered && (
				<Html position={[0, 0.18, 0]} center>
					<div style={{ background: "rgba(0,0,0,0.8)", color: "white", padding: "8px 16px", borderRadius: "8px", fontSize: "14px", whiteSpace: "nowrap" }}>
						Нажмите для очков
					</div>
				</Html>
			)}
		</group>
	);
}

function SafetyGloves({ position }) {
	const inventory = useGameStore((s) => s.inventory);
	const equipItem = useGameStore((s) => s.equipItem);
	const updateActionTime = useGameStore((s) => s.updateActionTime);
	const [hovered, setHovered] = useState(false);
	const groupRef = useRef();

	useFrame((state) => {
		if (groupRef.current && hovered && !inventory.gloves) {
			groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
		}
	});

	const handleClick = () => {
		if (!inventory.gloves) {
			equipItem("gloves");
			updateActionTime();
		}
	};

	if (inventory.gloves) return null;

	const gloveColor = hovered ? "#FF8844" : "#CC6633";
	const cuffColor = hovered ? "#FFAA66" : "#DD8844";

	return (
		<group ref={groupRef} position={position}>
			<group onClick={handleClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
				{/* Left glove - palm */}
				<mesh position={[-0.03, 0.02, 0]} castShadow>
					<boxGeometry args={[0.04, 0.08, 0.03]} />
					<meshStandardMaterial color={gloveColor} roughness={0.7} />
				</mesh>
				{/* Left glove - thumb */}
				<mesh position={[-0.05, 0.06, 0]} rotation={[0, 0, Math.PI / 4]}>
					<cylinderGeometry args={[0.008, 0.008, 0.04, 8]} />
					<meshStandardMaterial color={gloveColor} roughness={0.7} />
				</mesh>
				{/* Left glove - fingers */}
				{[0, 0.015, 0.03].map((z, i) => (
					<mesh key={`lf-${i}`} position={[-0.03, 0.07, z - 0.01]}>
						<cylinderGeometry args={[0.007, 0.007, 0.03, 8]} />
						<meshStandardMaterial color={gloveColor} roughness={0.7} />
					</mesh>
				))}
				{/* Right glove - palm */}
				<mesh position={[0.03, 0.02, 0]} castShadow>
					<boxGeometry args={[0.04, 0.08, 0.03]} />
					<meshStandardMaterial color={gloveColor} roughness={0.7} />
				</mesh>
				{/* Right glove - thumb */}
				<mesh position={[0.05, 0.06, 0]} rotation={[0, 0, -Math.PI / 4]}>
					<cylinderGeometry args={[0.008, 0.008, 0.04, 8]} />
					<meshStandardMaterial color={gloveColor} roughness={0.7} />
				</mesh>
				{/* Right glove - fingers */}
				{[0, 0.015, 0.03].map((z, i) => (
					<mesh key={`rf-${i}`} position={[0.03, 0.07, z - 0.01]}>
						<cylinderGeometry args={[0.007, 0.007, 0.03, 8]} />
						<meshStandardMaterial color={gloveColor} roughness={0.7} />
					</mesh>
				))}
				{/* Cuff rings */}
				<mesh position={[-0.03, -0.02, 0]}>
					<boxGeometry args={[0.05, 0.02, 0.035]} />
					<meshStandardMaterial color={cuffColor} roughness={0.5} />
				</mesh>
				<mesh position={[0.03, -0.02, 0]}>
					<boxGeometry args={[0.05, 0.02, 0.035]} />
					<meshStandardMaterial color={cuffColor} roughness={0.5} />
				</mesh>
			</group>
			{hovered && (
				<Html position={[0, 0.22, 0]} center>
					<div style={{ background: "rgba(0,0,0,0.8)", color: "white", padding: "8px 16px", borderRadius: "8px", fontSize: "14px", whiteSpace: "nowrap" }}>
						Нажмите для перчаток
					</div>
				</Html>
			)}
		</group>
	);
}

function SafetyShoes({ position }) {
	const inventory = useGameStore((s) => s.inventory);
	const equipItem = useGameStore((s) => s.equipItem);
	const updateActionTime = useGameStore((s) => s.updateActionTime);
	const [hovered, setHovered] = useState(false);
	const groupRef = useRef();

	useFrame((state) => {
		if (groupRef.current && hovered && !inventory.shoes) {
			groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
		}
	});

	const handleClick = () => {
		if (!inventory.shoes) {
			equipItem("shoes");
			updateActionTime();
		}
	};

	if (inventory.shoes) return null;

	const leatherColor = hovered ? "#554433" : "#332211";
	const soleColor = "#111";

	return (
		<group ref={groupRef} position={position}>
			<group onClick={handleClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
				{/* Toe cap */}
				<mesh position={[0, 0.02, 0.1]} castShadow>
					<boxGeometry args={[0.1, 0.06, 0.04]} />
					<meshStandardMaterial color={leatherColor} roughness={0.8} />
				</mesh>
				{/* Main body */}
				<mesh position={[0, 0.02, 0]} castShadow>
					<boxGeometry args={[0.12, 0.07, 0.18]} />
					<meshStandardMaterial color={leatherColor} roughness={0.8} />
				</mesh>
				{/* Ankle collar */}
				<mesh position={[0, 0.06, -0.08]}>
					<cylinderGeometry args={[0.05, 0.05, 0.03, 16]} />
					<meshStandardMaterial color={leatherColor} roughness={0.8} />
				</mesh>
				{/* Sole */}
				<mesh position={[0, -0.04, 0]} castShadow>
					<boxGeometry args={[0.14, 0.03, 0.24]} />
					<meshStandardMaterial color={soleColor} roughness={0.95} />
				</mesh>
				{/* Heel */}
				<mesh position={[0, -0.07, -0.08]} castShadow>
					<boxGeometry args={[0.1, 0.03, 0.05]} />
					<meshStandardMaterial color={soleColor} roughness={0.95} />
				</mesh>
				{/* Steel toe cap indicator */}
				<mesh position={[0, 0.05, 0.11]}>
					<boxGeometry args={[0.09, 0.015, 0.03]} />
					<meshStandardMaterial color="#888" metalness={0.8} roughness={0.2} />
				</mesh>
			</group>
			{hovered && (
				<Html position={[0, 0.22, 0]} center>
					<div style={{ background: "rgba(0,0,0,0.8)", color: "white", padding: "8px 16px", borderRadius: "8px", fontSize: "14px", whiteSpace: "nowrap" }}>
						Нажмите для ботинок
					</div>
				</Html>
			)}
		</group>
	);
}

function ExitDoor() {
	const inventory = useGameStore((s) => s.inventory);
	const setPhase = useGameStore((s) => s.setPhase);
	const addError = useGameStore((s) => s.addError);
	const addCorrectAction = useGameStore((s) => s.addCorrectAction);
	const updateActionTime = useGameStore((s) => s.updateActionTime);
	const [hovered, setHovered] = useState(false);
	const [blocked, setBlocked] = useState(false);

	const allEquipped =
		inventory.helmet &&
		inventory.glasses &&
		inventory.gloves &&
		inventory.shoes;

	const handleClick = () => {
		updateActionTime();
		if (!allEquipped) {
			if (!inventory.helmet) {
				addError("ERROR_NO_HELMET", "Попытка выйти без каски");
			}
			setBlocked(true);
			setTimeout(() => setBlocked(false), 2000);
		} else {
			addCorrectAction("Экипировка СИЗ завершена");
			setPhase(2);
		}
	};

	return (
		<group position={[3.9, 1.1, 1.5]} rotation={[0, -Math.PI / 2, 0]}>
			<mesh>
				<boxGeometry args={[1.1, 2.2, 0.15]} />
				<meshStandardMaterial color="#8B4513" roughness={0.7} />
			</mesh>
			<mesh
				position={[0, 0, 0.08]}
				onClick={handleClick}
				onPointerOver={() => setHovered(true)}
				onPointerOut={() => setHovered(false)}
			>
				<boxGeometry args={[0.9, 2, 0.1]} />
				<meshStandardMaterial
					color={blocked ? "#FF4444" : hovered ? "#90EE90" : "#6B8E23"}
					roughness={0.6}
				/>
			</mesh>
			<mesh position={[0.35, 0, 0.15]}>
				<sphereGeometry args={[0.04, 16, 16]} />
				<meshStandardMaterial color="#888" metalness={0.9} roughness={0.1} />
			</mesh>
			<mesh position={[0, 1.3, 0.2]}>
				<boxGeometry args={[0.3, 0.1, 0.02]} />
				<meshStandardMaterial
					color="#00FF00"
					emissive="#00FF00"
					emissiveIntensity={0.5}
				/>
			</mesh>
			{hovered && !blocked && (
				<Html position={[0, 0.8, 0.3]} center>
					<div
						style={{
							background: allEquipped
								? "rgba(0,128,0,0.9)"
								: "rgba(255,165,0,0.9)",
							color: "white",
							padding: "10px 20px",
							borderRadius: "8px",
							fontSize: "14px",
							fontWeight: "bold",
							pointerEvents: "none",
						}}
					>
						{allEquipped ? "Войти в цех" : "Наденьте все СИЗ"}
					</div>
				</Html>
			)}
			{blocked && (
				<Html position={[0, 0.8, 0.3]} center>
					<div
						style={{
							background: "rgba(192,0,0,0.95)",
							color: "white",
							padding: "12px 20px",
							borderRadius: "8px",
							fontSize: "14px",
							fontWeight: "bold",
							pointerEvents: "none",
						}}
					>
						Наденьте каску!
					</div>
				</Html>
			)}
		</group>
	);
}
