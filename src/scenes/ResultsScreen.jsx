import { useEffect, useState } from "react";
import { useGameStore } from "../stores/gameStore";

export default function ResultsScreen() {
	const score = useGameStore((s) => s.score);
	const errors = useGameStore((s) => s.errors);
	const correctActions = useGameStore((s) => s.correctActions);
	const restart = useGameStore((s) => s.restart);
	const reset = useGameStore((s) => s.reset);

	const [displayScore, setDisplayScore] = useState(0);
	const passed = score >= 80;

	// Animate score counting up
	useEffect(() => {
		const duration = 1500;
		const steps = 30;
		const increment = score / steps;
		let current = 0;

		const timer = setInterval(() => {
			current += increment;
			if (current >= score) {
				setDisplayScore(score);
				clearInterval(timer);
			} else {
				setDisplayScore(Math.floor(current));
			}
		}, duration / steps);

		return () => clearInterval(timer);
	}, [score]);

	const circumference = 2 * Math.PI * 90;
	const strokeDashoffset = circumference - (displayScore / 100) * circumference;
	const scoreColor = passed ? "#00CC44" : score >= 50 ? "#FFA500" : "#CC0000";

	const getRecommendations = () => {
		const recommendations = [];

		if (errors.some((e) => e.code === "ERROR_NO_HELMET")) {
			recommendations.push(
				"Всегда надевайте защитную каску перед входом в производственный цех.",
			);
		}
		if (errors.some((e) => e.code === "ERROR_NO_ESTOP")) {
			recommendations.push(
				"При обнаружении аварийной ситуации немедленно нажмите кнопку аварийной остановки.",
			);
		}
		if (errors.some((e) => e.code === "ERROR_NO_ALARM")) {
			recommendations.push(
				"Незамедлительно оповестите всех работников о пожаре, включив пожарную тревогу.",
			);
		}
		if (errors.some((e) => e.code === "ERROR_NO_EXTINGUISHER")) {
			recommendations.push(
				"Изучите порядок применения огнетушителя и следуйте ему при тушении возгораний.",
			);
		}

		if (recommendations.length === 0) {
			recommendations.push(
				"Отличная работа! Вы правильно выполнили все действия по эвакуации.",
			);
			recommendations.push(
				"Продолжайте соблюдать правила безопасности на рабочем месте.",
			);
		}

		return recommendations;
	};

	return (
		<div className="results-screen">
			<div className="results-panel">
				<h1>ИНСТРУКТАЖ ЗАВЕРШЁН</h1>

				{/* Score Circle */}
				<div className="score-display">
					<svg className="score-circle" viewBox="0 0 200 200">
						<circle className="score-bg" cx="100" cy="100" r="90" />
						<circle
							className="score-fill"
							cx="100"
							cy="100"
							r="90"
							stroke={scoreColor}
							strokeDasharray={circumference}
							strokeDashoffset={strokeDashoffset}
							style={{ transition: "stroke-dashoffset 1.5s ease-out" }}
						/>
					</svg>
					<div className="score-value" style={{ color: scoreColor }}>
						{displayScore}
					</div>
					<div
						className={`score-label ${passed ? "status-pass" : "status-fail"}`}
					>
						{passed ? "СДАЛ" : "НЕ СДАЛ"}
					</div>
				</div>

				{/* Errors Section */}
				{errors.length > 0 && (
					<div className="details-section">
						<h3>Допущенные ошибки</h3>
						<div className="error-list">
							{errors.map((error, index) => (
								<div key={index} className="error-item">
									<span className="icon">⚠️</span>
									<span className="text">{error.description}</span>
									<span className="penalty">-{error.penalty}</span>
								</div>
							))}
						</div>
					</div>
				)}

				{/* Correct Actions Section */}
				{correctActions.length > 0 && (
					<div className="details-section">
						<h3>Выполненные действия</h3>
						<div className="action-list">
							{correctActions.map((action, index) => (
								<div key={index} className="action-item">
									<span className="icon">✓</span>
									<span className="text">{action.action}</span>
								</div>
							))}
						</div>
					</div>
				)}

				{/* Recommendations */}
				<div className="details-section">
					<h3>Рекомендации</h3>
					<div className="recommendation">
						{getRecommendations().map((rec, index) => (
							<p
								key={index}
								style={{
									marginBottom:
										index < getRecommendations().length - 1 ? "10px" : 0,
								}}
							>
								{rec}
							</p>
						))}
					</div>
				</div>

				{/* Buttons */}
				<div className="results-buttons">
					<button className="results-btn primary" onClick={restart}>
						ПОВТОРИТЬ
					</button>
					<button className="results-btn secondary" onClick={reset}>
						ЗАВЕРШИТЬ
					</button>
				</div>
			</div>
		</div>
	);
}
