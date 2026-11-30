export function getEarnedPoints(oldLevel, newLevel){
    const levelsGained = newLevel - oldLevel
    return Math.max(0, levelsGained) * 5
}