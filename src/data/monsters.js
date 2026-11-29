import slimeImage from "../assets/slime-corrompu.png"

export const slime = {
    id: "corrupted-slime",
    name: "Slime Corrompu",
    level: 1,
    image: slimeImage,
    maxHealth: 20,
    goldReward: 5,
    hue: 0
}

export const zones = [
    {id: "forest", name: "Forêt maudite", monsters: [
            slime,
            {id: "venom", name: "Slime venimeux", level: 2, maxHealth: 30, goldReward: 8, image: slimeImage, hue: 45}
        ]},
    {id: "swamp", name: "Marais toxique", monsters: [
            {id: "toxic", name: "Slime toxique", level: 3, maxHealth: 45, goldReward: 12, image: slimeImage, hue: 90},
            {id: "abyss", name: "Slime abyssal", level: 4, maxHealth: 60, goldReward: 18, image: slimeImage, hue: 130}
        ]},
    {id: "ruins", name: "Ruines spectrales", monsters: [
            {id: "ghost", name: "Slime spectrales", level: 5, maxHealth: 90, goldReward: 30, image: slimeImage, hue: 190},
            {id: "royal", name: "Slime royal", level: 6, maxHealth: 120, goldReward: 45, image: slimeImage, hue: 260}
        ]}
]