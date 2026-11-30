export function getXpRequired(level){
    return Math.ceil(20 * 1.25 ** (level - 1))
}

export function addXp(level, xp, amount){
    let nextLevel = level
    let nextXp = xp + amount

    while (nextXp >= getXpRequired(nextLevel)){
        nextXp -= getXpRequired(nextLevel)
        nextLevel++
    }

    return {level: nextLevel, xp: nextXp}
}