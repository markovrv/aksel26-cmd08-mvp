import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect } from "react";
import { useGameStore } from "./stores/gameStore";
import StartScreen from "./scenes/StartScreen";
import DressingRoom from "./scenes/DressingRoom";
import Workshop from "./scenes/Workshop";
import ResultsScreen from "./scenes/ResultsScreen";
import HintSystem from "./components/HintSystem";
import ErrorBoundary from "./components/ErrorBoundary";
import ExtinguishMinigame from "./components/ExtinguishMinigame";
import "./App.css";

function Scene3D() {
	const phase = useGameStore((s) => s.phase);

	// Phase 0 (StartScreen) and Phase 4 (ResultsScreen) are rendered outside Canvas
	if (phase === 0 || phase === 4) return null;

	switch (phase) {
		case 1:
			return <DressingRoom />;
		case 2:
		case 3:
			return <Workshop />;
		default:
			return null;
	}
}

function SmokeTimer() {
	const tickSmokeTimer = useGameStore((s) => s.tickSmokeTimer);
	const fireActive = useGameStore((s) => s.fireActive);
	const fireExtinguished = useGameStore((s) => s.fireExtinguished);

	useEffect(() => {
		if (!fireActive || fireExtinguished) return;
		const interval = setInterval(() => {
			tickSmokeTimer(1);
		}, 1000);
		return () => clearInterval(interval);
	}, [fireActive, fireExtinguished, tickSmokeTimer]);

	return null;
}

function App() {
	const phase = useGameStore((s) => s.phase);
	const extinguisherMinigameActive = useGameStore((s) => s.extinguisherMinigameActive);
	const closeExtinguisherMinigame = useGameStore((s) => s.closeExtinguisherMinigame);
	const smokeDeath = useGameStore((s) => s.smokeDeath);

	const bodyClass = extinguisherMinigameActive ? "minigame-body" : "";

	return (
		<div className={`app ${bodyClass}`}>
			<SmokeTimer />
			<ErrorBoundary>
				{/* Start screen - outside Canvas */}
				{phase === 0 && <StartScreen />}

				{/* 3D scene - inside Canvas */}
				{phase !== 0 && phase !== 4 && (
					<div className="canvas-wrapper">
						<Canvas
							camera={{ position: [0, 1.6, 5], fov: 60 }}
							gl={{ antialias: true, powerPreference: "low-power" }}
							dpr={[1, 1.5]}
						>
							<Suspense fallback={null}>
								<Scene3D />
							</Suspense>
						</Canvas>
					</div>
				)}

				{/* Death screen */}
				{smokeDeath && (
					<div className="death-screen">
						<div className="death-panel">
							<h1>💀 ПОГИБ</h1>
							<p>Вы не успели потушить пожар и погибли от угарного газа.</p>
							<p className="death-timer-text">Время вышло</p>
							<button className="death-btn" onClick={() => useGameStore.getState().reset()}>
								ЗАВЕРШИТЬ
							</button>
						</div>
					</div>
				)}

				{/* Results screen - outside Canvas */}
				{phase === 4 && !smokeDeath && <ResultsScreen />}

				{/* Extinguish minigame - outside Canvas */}
				{extinguisherMinigameActive && (
					<ExtinguishMinigame onClose={closeExtinguisherMinigame} />
				)}

				{/* UI overlays - always visible during gameplay */}
				{(phase === 1 || phase === 2 || phase === 3) && (
					<>
						<HintSystem />
						<UIOverlay />
					</>
				)}
			</ErrorBoundary>
		</div>
	);
}

function UIOverlay() {
	const phase = useGameStore((s) => s.phase);
	const inventory = useGameStore((s) => s.inventory);
	const alarmTriggered = useGameStore((s) => s.alarmTriggered);
	const waypointsPassed = useGameStore((s) => s.waypointsPassed);
	const fireActive = useGameStore((s) => s.fireActive);
	const fireExtinguished = useGameStore((s) => s.fireExtinguished);
	const estopPressed = useGameStore((s) => s.estopPressed);
	const smokeTimeLeft = useGameStore((s) => s.smokeTimeLeft);
	const smokeDeath = useGameStore((s) => s.smokeDeath);
	const passWaypoint = useGameStore((s) => s.passWaypoint);
	const addCorrectAction = useGameStore((s) => s.addCorrectAction);
	const checkEvacuationValidity = useGameStore((s) => s.checkEvacuationValidity);
	const setPhase = useGameStore((s) => s.setPhase);

	const handleEvacuate = () => {
		passWaypoint("Exit");
		addCorrectAction("Пройдена точка Выход");
		checkEvacuationValidity();
		setTimeout(() => setPhase(4), 1000);
	};

	return (
		<div className="ui-overlay">
			{fireActive && !fireExtinguished && !smokeDeath && (
				<>
					<div className="fire-warning">
						⚠️ ВНИМАНИЕ — ЗАДЫМЛЕНИЕ В ЗОНЕ СТАНКА №2
					</div>
					<div className="smoke-timer">
						<span className="smoke-timer-icon">💨</span>
						<span className="smoke-timer-text">{Math.ceil(smokeTimeLeft)}с</span>
						<div className="smoke-timer-bar">
							<div
								className="smoke-timer-fill"
								style={{ width: `${(smokeTimeLeft / 60) * 100}%` }}
							/>
						</div>
					</div>
				</>
			)}

			{phase === 1 && (
				<div className="equipment-panel">
					<h3>СИЗ</h3>
					<div className="equipment-grid">
						<div
							className={`equipment-item ${inventory.helmet ? "equipped" : ""}`}
						>
							<span className="icon">⛑️</span>
							<span>Каска</span>
						</div>
						<div
							className={`equipment-item ${inventory.glasses ? "equipped" : ""}`}
						>
							<span className="icon">🥽</span>
							<span>Очки</span>
						</div>
						<div
							className={`equipment-item ${inventory.gloves ? "equipped" : ""}`}
						>
							<span className="icon">🧤</span>
							<span>Перчатки</span>
						</div>
						<div
							className={`equipment-item ${inventory.shoes ? "equipped" : ""}`}
						>
							<span className="icon">👢</span>
							<span>Ботинки</span>
						</div>
					</div>
				</div>
			)}

			{alarmTriggered && (
				<div className="alarm-indicator">
					<span className="pulse"></span>
					<span>ТРЕВОГА</span>
				</div>
			)}

			{/* Phase 3 Actions Panel */}
			{phase === 3 && (
				<div className="actions-panel">
					<h4>Порядок действий</h4>
					<div className="action-list">
						<div className={`action-step ${alarmTriggered ? "done" : ""}`}>
							<span className="step-number">1</span>
							<span>🔔 Тревога</span>
						</div>
						<div className={`action-step ${estopPressed ? "done" : ""}`}>
							<span className="step-number">2</span>
							<span>🛑 Стоп</span>
						</div>
						<div className={`action-step ${fireExtinguished ? "done" : ""}`}>
							<span className="step-number">3</span>
							<span>🧯 Тушить</span>
						</div>
						<div
							className={`action-step ${waypointsPassed.Exit ? "done" : ""}`}
						>
							<span className="step-number">4</span>
							<span>🚪 Выход</span>
						</div>
					</div>
				</div>
			)}

			{phase === 3 && (
				<div className="waypoint-panel">
					<h4>Маршрут эвакуации</h4>
					<div className="waypoints">
						<div className={`waypoint ${waypointsPassed.A ? "passed" : ""}`}>
							A
						</div>
						<div className="waypoint-line"></div>
						<div className={`waypoint ${waypointsPassed.B ? "passed" : ""}`}>
							B
						</div>
						<div className="waypoint-line"></div>
						<div className={`waypoint ${waypointsPassed.Exit ? "passed" : ""}`}>
							🚪
						</div>
					</div>
					{!waypointsPassed.Exit && (
						<button className="evacuate-btn" onClick={handleEvacuate}>
							🚪 ЭВАКУИРОВАТЬСЯ
						</button>
					)}
				</div>
			)}

			<div className="phase-indicator">
				{phase === 1 && "Фаза 1: Экипировка"}
				{phase === 2 && "Фаза 2: Цех"}
				{phase === 3 && "Фаза 3: Эвакуация"}
			</div>
		</div>
	);
}

export default App;
