export function getPrice(rank){
    return Math.ceil(5 * 1.15 ** rank)
}

export function getQuote(rank, gold, mode){
    const limit = mode === "MAX" ? 10000 : Number(mode)
    let count = 0
    let cost = 0

    while(count < limit){
        const price = getPrice(rank + count)
        if (!Number.isSafeInteger(cost + price)) break
        if (mode === "MAX" && cost + price > gold) break
        cost += price
        count ++
    }

    const complete = mode === "MAX" || count === limit
    return {count, cost, affordable: complete && count > 0 && cost <= gold}

}