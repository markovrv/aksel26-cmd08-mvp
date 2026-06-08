import { useState } from "react";
import { useGameStore } from "../stores/gameStore";

export default function StartScreen() {
	const setPhase = useGameStore((s) => s.setPhase);
	const user = useGameStore((s) => s.user);
	const [showRules, setShowRules] = useState(false);

	const handleStart = () => {
		setPhase(1);
	};

	return (
		<div className="start-screen">
			<div className="start-panel">
				<h1>ИНСТРУКТАЖ ПО ОХРАНЕ ТРУДА</h1>
				<h2>Сценарий: Пожар в цехе №3</h2>

				<div className="employee-info">
					<div className="avatar">👷</div>
					<div className="employee-details">
						<div className="name">{user.name}</div>
						<div className="position">{user.position}</div>
						<div
							className="position"
							style={{ fontSize: "14px", color: "#888" }}
						>
							{user.department}
						</div>
					</div>
				</div>

				<button className="start-btn" onClick={handleStart}>
					НАЧАТЬ ИНСТРУКТАЖ
				</button>

				<div className="rules-link" onClick={() => setShowRules(true)}>
					Читать правила ТБ перед началом
				</div>
			</div>

			{showRules && (
				<div className="rules-overlay" onClick={() => setShowRules(false)}>
					<div className="rules-modal" onClick={(e) => e.stopPropagation()}>
						<button className="rules-close" onClick={() => setShowRules(false)}>
							✕
						</button>
						<h2>Правила техники безопасности</h2>

						<div className="rules-content">
							<h3>1. Средства индивидуальной защиты</h3>
							<ul>
								<li>Перед входом в производственное помещение наденьте защитную каску.</li>
								<li>Используйте защитные очки при работе с оборудованием.</li>
								<li>Рабочая обувь должна быть закрытой, на нескользящей подошве.</li>
								<li>При работе с химическими веществами используйте перчатки.</li>
							</ul>

							<h3>2. Действия при пожаре</h3>
							<ul>
								<li>Сохраняйте спокойствие и не поддавайтесь панике.</li>
								<li>Немедленно нажмите кнопку аварийной остановки оборудования.</li>
								<li>Включите пожарную сигнализацию, чтобы оповестить всех работников.</li>
								<li>Примените огнетушитель для тушения возгорания на начальной стадии.</li>
								<li>Если очаг возгорания находится вблизи выхода, покиньте помещение.</li>
							</ul>

							<h3>3. Эвакуация</h3>
							<ul>
								<li>Следуйте к ближайшему эвакуационному выходу.</li>
								<li>Двигайтесь по направлению к знакам эвакуации.</li>
								<li>Не пользуйтесь лифтами — используйте лестницы.</li>
								<li>Помогите коллегам, нуждающимся в помощи.</li>
								<li>После эвакуации соберитесь в установленном месте сбора.</li>
							</ul>

							<h3>4. Запрещается</h3>
							<ul>
								<li>Прикасаться к электрооборудованию мокрыми руками.</li>
								<li>Загромождать проходы и эвакуационные выходы.</li>
								<li>Использовать неисправные инструменты и оборудование.</li>
								<li>Оставлять без присмотра работающее оборудование.</li>
								<li>Игнорировать сигналы пожарной тревоги.</li>
							</ul>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
