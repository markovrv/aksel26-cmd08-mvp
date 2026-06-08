import { create } from "zustand";

const INITIAL_USER = {
	name: "Иванов Иван Иванович",
	position: "Оператор станка с ЧПУ",
	department: "Цех №3",
};

const INITIAL_INVENTORY = {
	helmet: false,
	glasses: false,
	gloves: false,
	shoes: false,
};

const INITIAL_ERRORS = [];

const getErrorPenalty = (code) => {
	const penalties = {
		ERROR_NO_HELMET: 10,
		ERROR_NO_GLASSSES: 5,
		ERROR_NO_GLOVES: 5,
		ERROR_NO_SHOES: 5,
		ERROR_NO_ALARM_FIRST: 20,
		ERROR_NO_ESTOP: 15,
		ERROR_NO_EXTINGUISHER: 15,
		ERROR_WRONG_ORDER_ALARM: 5,
		ERROR_WRONG_ORDER_ESTOP: 5,
		ERROR_WRONG_ORDER_EXTINGUISH: 5,
		ERROR_LEFT_WITHOUT_EXTINGUISH: 10,
		ERROR_LEFT_WITHOUT_ALARM: 10,
	};
	return penalties[code] || 5;
};

export const useGameStore = create((set, get) => ({
	// Game phase: 0 = start screen, 1 = dressing room, 2 = workshop, 3 = fire emergency, 4 = results
	phase: 0,
	setPhase: (phase) => set({ phase }),

	// User info
	user: { ...INITIAL_USER },

	// Inventory/equipment state
	inventory: { ...INITIAL_INVENTORY },
	equipItem: (item) =>
		set((state) => ({
			inventory: { ...state.inventory, [item]: true },
		})),

	// Fire state
	fireActive: false,
	fireIntensity: 0,
	estopPressed: false,
	alarmTriggered: false,
	evacuationStarted: false,
	fireExtinguished: false,
	extinguisherTaken: false,

	// Smoke/death timer (60 seconds from fire start)
	smokeDeath: false,
	smokeTimeLeft: 60,

	startFire: () => set({ fireActive: true, fireIntensity: 1, smokeTimeLeft: 60, smokeDeath: false }),
	tickSmokeTimer: (delta) => {
		const s = get();
		if (!s.fireActive || s.fireExtinguished || s.smokeDeath) return;
		const newTime = Math.max(0, s.smokeTimeLeft - delta);
		set({ smokeTimeLeft: newTime });
		if (newTime <= 0) {
			set({ smokeDeath: true });
			s.addError("ERROR_SMOKE_DEATH", "Погиб от угарного газа — не успел потушить пожар");
		}
	},
	setFireIntensity: (intensity) =>
		set({ fireIntensity: Math.max(0, Math.min(1, intensity)) }),

	pressEstop: () => {
		const state = get();
		if (!state.alarmTriggered) {
			state.addError(
				"ERROR_WRONG_ORDER_ESTOP",
				"Кнопка аварийной остановки нажата до пожарной тревоги",
			);
		}
		set({ estopPressed: true });
		state.addCorrectAction("Аварийная остановка нажата");
	},

	triggerAlarm: () => {
		const state = get();
		set({ alarmTriggered: true });
		state.addCorrectAction("Пожарная тревога включена");
	},

	startEvacuation: () => set({ evacuationStarted: true }),

	extinguishFire: () => {
		const state = get();
		if (!state.alarmTriggered) {
			state.addError(
				"ERROR_WRONG_ORDER_EXTINGUISH",
				"Тушение до пожарной тревоги",
			);
		} else if (!state.estopPressed) {
			state.addError(
				"ERROR_WRONG_ORDER_ESTOP",
				"Тушение до аварийной остановки",
			);
		}
		set({ fireExtinguished: true, fireIntensity: 0 });
		state.addCorrectAction("Пожар потушен");
	},

	takeExtinguisher: () => {
		set({ extinguisherTaken: true });
		get().addCorrectAction("Огнетушитель взят");
	},

	// Evacuation waypoints
	waypointsPassed: { A: false, B: false, Exit: false },
	passWaypoint: (wp) =>
		set((state) => ({
			waypointsPassed: { ...state.waypointsPassed, [wp]: true },
		})),

	// Errors and scoring
	errors: [...INITIAL_ERRORS],
	score: 100,
	addError: (errorCode, description) =>
		set((state) => {
			const penalty = getErrorPenalty(errorCode);
			return {
				errors: [
					...state.errors,
					{ code: errorCode, description, timestamp: Date.now(), penalty },
				],
				score: Math.max(0, state.score - penalty),
			};
		}),

	// Completed correct actions
	correctActions: [],
	addCorrectAction: (action) =>
		set((state) => ({
			correctActions: [
				...state.correctActions,
				{ action, timestamp: Date.now() },
			],
		})),

	// Timer for hints
	lastActionTime: Date.now(),
	updateActionTime: () => set({ lastActionTime: Date.now() }),

	// Extinguisher minigame flag
	extinguisherMinigameActive: false,
	openExtinguisherMinigame: () => set({ extinguisherMinigameActive: true }),
	closeExtinguisherMinigame: () => set({ extinguisherMinigameActive: false }),

	// Check evacuation validity and add errors for missed actions
	checkEvacuationValidity: () => {
		const state = get();
		if (!state.alarmTriggered) {
			state.addError(
				"ERROR_NO_ALARM_FIRST",
				"Пожарная тревога не была включена",
			);
		}
		if (!state.estopPressed) {
			state.addError("ERROR_NO_ESTOP", "Аварийная остановка не была нажата");
		}
		if (state.fireActive && !state.fireExtinguished) {
			state.addError(
				"ERROR_LEFT_WITHOUT_EXTINGUISH",
				"Покинул цех без тушения пожара",
			);
		}
	},

	// Reset functions
	reset: () =>
		set({
			phase: 0,
			inventory: { ...INITIAL_INVENTORY },
			fireActive: false,
			fireIntensity: 0,
			estopPressed: false,
			alarmTriggered: false,
			evacuationStarted: false,
			fireExtinguished: false,
			extinguisherMinigameActive: false,
			extinguisherTaken: false,
			smokeDeath: false,
			smokeTimeLeft: 60,
			waypointsPassed: { A: false, B: false, Exit: false },
			errors: [],
			score: 100,
			correctActions: [],
			lastActionTime: Date.now(),
		}),

	restart: () =>
		set({
			phase: 1,
			inventory: { ...INITIAL_INVENTORY },
			fireActive: false,
			fireIntensity: 0,
			estopPressed: false,
			alarmTriggered: false,
			evacuationStarted: false,
			fireExtinguished: false,
			extinguisherMinigameActive: false,
			extinguisherTaken: false,
			smokeDeath: false,
			smokeTimeLeft: 60,
			waypointsPassed: { A: false, B: false, Exit: false },
			errors: [],
			score: 100,
			correctActions: [],
			lastActionTime: Date.now(),
		}),
}));
