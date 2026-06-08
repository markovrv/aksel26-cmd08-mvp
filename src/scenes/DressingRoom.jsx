import { PerspectiveCamera } from "@react-three/drei";
import { OrbitControls } from "@react-three/drei";
import { ContactShadows } from "@react-three/drei";
import { DressScene } from "./DressScene";

export default function DressingRoom() {
	return (
		<>
			<PerspectiveCamera makeDefault position={[0, 1.6, 3]} fov={60} />
			<OrbitControls
				enablePan={false}
				enableZoom={true}
				minDistance={2}
				maxDistance={6}
				minPolarAngle={Math.PI / 4}
				maxPolarAngle={Math.PI / 2}
				target={[0, 1, 0]}
			/>
			<ambientLight intensity={0.4} />
			<directionalLight
				position={[5, 8, 5]}
				intensity={1}
				castShadow
				shadow-mapSize={[2048, 2048]}
				shadow-camera-far={20}
				shadow-camera-left={-10}
				shadow-camera-right={10}
				shadow-camera-top={10}
				shadow-camera-bottom={-10}
			/>

			{/* Fluorescent ceiling lights */}
			<CeilingLights />

			<DressScene />

			<ContactShadows
				position={[0, 0, 0]}
				opacity={0.4}
				scale={20}
				blur={2}
				far={10}
			/>

			{/* Industrial floor */}
			<mesh
				rotation={[-Math.PI / 2, 0, 0]}
				position={[0, 0.01, 0]}
				receiveShadow
			>
				<planeGeometry args={[10, 10]} />
				<meshStandardMaterial
					color="#8a8a8a"
					roughness={0.85}
					metalness={0.05}
				/>
			</mesh>

			{/* Background walls */}
			<Walls />
		</>
	);
}

function CeilingLights() {
	const lights = [
		[-2, 2.9, -1],
		[2, 2.9, -1],
		[-2, 2.9, 2],
		[2, 2.9, 2],
	];

	return (
		<>
			{lights.map((pos, i) => (
				<group key={i} position={pos}>
					{/* Light fixture housing */}
					<mesh>
						<boxGeometry args={[1.2, 0.05, 0.3]} />
						<meshStandardMaterial
							color="#e0e0e0"
							metalness={0.8}
							roughness={0.2}
						/>
					</mesh>
					{/* Light panel */}
					<mesh position={[0, -0.03, 0]}>
						<boxGeometry args={[1.1, 0.02, 0.25]} />
						<meshStandardMaterial
							color="#ffffff"
							emissive="#ffffff"
							emissiveIntensity={0.8}
						/>
					</mesh>
					<pointLight
						position={[0, -0.1, 0]}
						intensity={0.5}
						color="#f0f8ff"
						distance={4}
						decay={2}
					/>
				</group>
			))}
		</>
	);
}

function Walls() {
	return (
		<group>
			{/* Back wall */}
			<mesh position={[0, 1.6, -3]} receiveShadow>
				<boxGeometry args={[8, 3.2, 0.1]} />
				<meshStandardMaterial color="#f5f5dc" roughness={0.9} />
			</mesh>

			{/* Left wall with divider */}
			<mesh position={[-4, 1.6, 0]} receiveShadow>
				<boxGeometry args={[0.1, 3.2, 6]} />
				<meshStandardMaterial color="#f5f5dc" roughness={0.9} />
			</mesh>
			{/* Wall divider stripe */}
			<mesh position={[-3.95, 1.2, 0]}>
				<boxGeometry args={[0.02, 0.15, 6]} />
				<meshStandardMaterial color="#555555" roughness={0.7} metalness={0.3} />
			</mesh>

			{/* Right wall */}
			<mesh position={[4, 1.6, 0]} receiveShadow>
				<boxGeometry args={[0.1, 3.2, 6]} />
				<meshStandardMaterial color="#f5f5dc" roughness={0.9} />
			</mesh>
		</group>
	);
}
