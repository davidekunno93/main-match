/** "+3", "−1" or "0", with a real minus sign. */
export const formatChange = (points: number) => (points > 0 ? `+${points}` : formatPoints(points));

export const formatPoints = (points: number) => String(points).replace('-', '−');

export const formatPointsLabel = (points: number) =>
    `${formatPoints(points)} ${Math.abs(points) === 1 ? 'point' : 'points'}`;
