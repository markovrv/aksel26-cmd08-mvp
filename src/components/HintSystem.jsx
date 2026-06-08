import { useEffect, useState, useRef } from "react";
import { useGameStore } from "../stores/gameStore";

export default function HintSystem() {
	const phase = useGameStore((s) => s.phase);
	const lastActionTime = useGameStore((s) => s.lastActionTime);
	const inventory = useGameStore((s) => s.inventory);
	const fireActive = useGameStore((s) => s.fireActive);
	const estopPressed = useGameStore((s) => s.estopPressed);
	const alarmTriggered = useGameStore((s) => s.alarmTriggered);
	const fireExtinguished = useGameStore((s) => s.fireExtinguished);

	const [hint, setHint] = useState(null);
	const [isError, setIsError] = useState(false);
	const timeoutRef = useRef(null);

	useEffect(() => {
		if (phase === 0 || phase === 4) return;

		const checkForHint = () => {
			const timeSinceLastAction = Date.now() - lastActionTime;
			const HINT_TIMEOUT = 20000; // 20 seconds

			if (timeSinceLastAction > HINT_TIMEOUT) {
				// Generate hint based on current state
				let newHint = null;
				let error = false;

				if (phase === 1) {
					// Dressing room phase
					const allEquipped =
						inventory.helmet &&
						inventory.glasses &&
						inventory.gloves &&
						inventory.shoes;
					if (!allEquipped) {
						const missing = [];
						if (!inventory.helmet) missing.push("каску");
						if (!inventory.glasses) missing.push("очки");
						if (!inventory.gloves) missing.push("перчатки");
						if (!inventory.shoes) missing.push("ботинки");
						newHint = `Наденьте ${missing.join(", ")} перед входом в цех`;
						error = true;
					}
				} else if (phase === 2 || phase === 3) {
					// Workshop phase with fire
					if (fireActive && !estopPressed) {
						newHint = "⚠️ Нажмите кнопку аварийной остановки (ESTOP)";
						error = true;
					} else if (estopPressed && !alarmTriggered) {
						newHint =
							"🔔 Включите пожарную тревогу — разбейте стекло и нажмите кнопку";
						error = true;
					} else if (alarmTriggered && !fireExtinguished) {
						newHint = "🧯 Найдите огнетушитель и потушите огонь";
					} else if (fireExtinguished) {
						newHint = "🚪 Следуйте к выходу по зелёным стрелкам";
					}
				}

				if (newHint) {
					setHint(newHint);
					setIsError(error);

					// Auto-hide after 5 seconds
					if (timeoutRef.current) clearTimeout(timeoutRef.current);
					timeoutRef.current = setTimeout(() => {
						setHint(null);
					}, 5000);
				}
			}
		};

		const interval = setInterval(checkForHint, 5000);
		return () => {
			clearInterval(interval);
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
		};
	}, [
		phase,
		lastActionTime,
		inventory,
		fireActive,
		estopPressed,
		alarmTriggered,
		fireExtinguished,
	]);

	if (!hint || phase === 0 || phase === 4) return null;

	return (
		<div className="hint-container">
			<div className={`hint-banner ${isError ? "error" : ""}`}>
				<span className="icon">{isError ? "⚠️" : "💡"}</span>
				<span>{hint}</span>
			</div>
		</div>
	);
}
