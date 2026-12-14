interface TourWithDistance {
	distanceM: number;
}

interface LogWithElevation {
	elevationM?: number | null;
}

export const distanceKm = (tour?: TourWithDistance | null): number => {
	if (!tour) return 0;
	return Math.round(tour.distanceM / 100) / 10;
};

export const elevationGain = (logs: readonly LogWithElevation[]): number => {
	const logsWithElevation = logs.filter((log) => log.elevationM != null);
	return logsWithElevation.reduce((sum, log, i) => {
		if (i === 0) {
			return 0;
		}
		const currentElevation = log.elevationM ?? 0;
		const previousElevation = logsWithElevation[i - 1]?.elevationM ?? 0;

		const diffInElevation = currentElevation - previousElevation;

		if (diffInElevation > 0) {
			return sum + diffInElevation;
		} else {
			return sum;
		}
	}, 0);
};
