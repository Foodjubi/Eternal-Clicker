<script setup>
import {computed, onUnmounted, ref, onMounted} from "vue";
import {slime, zones} from '../data/monsters.js'
import {getQuote} from "@/utils/upgradePricing.js";
import UpgradeShop from "@/components/UpgradeShop.vue";
import {getXpRequired, addXp} from "@/utils/playerProgression.js";
import {getEarnedPoints} from "@/utils/playerStats.js";

const clicks = ref(0)
const kills = ref(0)
const respawnDelay = 2000
const gold = ref(0)
let respawnTimer = null
const upgradeRank = ref(0)
const isDead = computed(() => health.value === 0)
const zoneIndex = ref(0)
const monsterIndex = ref(0)
const zoneKills = ref(0)
const zone = computed(() => zones[zoneIndex.value])
const monster = computed(() => zone.value.monsters[monsterIndex.value])
const health = ref(monster.value.maxHealth)
const hasNextZone = computed(() => zoneIndex.value < zones.length - 1)
const canAdvance = computed(() => hasNextZone.value && zoneKills.value >= 3 && !isDead.value)
const playerLevel = ref(1)
const xp = ref(0)
const xpRequired = computed(() => getXpRequired(playerLevel.value))
const statsPoints = ref(0)
const stregth = ref(0)
const damage = computed(() => { return 2 + upgradeRank.value + stregth.value })
const autoUnlocked = ref(false)
const autoUnlockPrice = 25
const autoDps = computed(() => {return autoUnlocked.value ? 1 : 0})
let autoTimer = null


function spawnNextMonster(){
  monsterIndex.value = (monsterIndex.value + 1) % zone.value.monsters.length
  health.value = monster.value.maxHealth
  respawnTimer = null
}

function cancelRespawn() {
  if(respawnTimer !== null){
    clearTimeout(respawnTimer)
    respawnTimer = null
  }
}

function gainXp(amount) {
  const oldLevel = playerLevel.value
  const result = addXp(oldLevel, xp.value, amount)

  statsPoints.value += getEarnedPoints(oldLevel, result.level)

  playerLevel.value = result.level
  xp.value = result.xp
}

function increaseStrength() {
  if(statsPoints.value <= 0) return

  statsPoints.value -= 1
  stregth.value += 1

}

function unlockAutoAttack(){
  if(autoUnlocked.value){
    return
  }

  if (gold.value < autoUnlockPrice) return

  gold.value -= autoUnlockPrice
  autoUnlocked.value = true
}

function applyDamage(amount){
  if(isDead.value || amount <= 0) return

  health.value = Math.max(0, health.value - amount)

  if(isDead.value){
    kills.value++
    zoneKills.value++
    gold.value += monster.value.goldReward
    gainXp(monster.value.level * 10)
    respawnTimer = setTimeout(spawnNextMonster, respawnDelay)
  }
}

function attack(){
  if(isDead.value){ return }

  clicks.value++
  applyDamage(damage.value)
}

function advanceZone(){
  if(!canAdvance.value){
    return
  }
  zoneIndex.value++
  monsterIndex.value = 0
  zoneKills.value = 0
  health.value = monster.value.maxHealth
}

function reset() {
  cancelRespawn()

  kills.value = 0
  clicks.value = 0
  gold.value = 0
  upgradeRank.value = 0

  zoneIndex.value = 0
  monsterIndex.value = 0
  zoneKills.value = 0

  health.value = monster.value.maxHealth
}

function buyUpgrade(mode){
  if(!["1", "10", "100", "MAX"].includes(mode)) return
  const quote = getQuote(upgradeRank.value, gold.value, mode)
  if(!quote.affordable) return
  gold.value -= quote.cost
  upgradeRank.value += quote.count
}

function startAutoAttack(){
  if(autoTimer !== null) return

  autoTimer = setInterval(() => {applyDamage(autoDps.value)}, 1000)
}

function stopAutoAttack(){
  if (autoTimer === null) return
  clearInterval(autoTimer)
  autoTimer = null
}

onUnmounted(startAutoAttack)
onUnmounted(() => {
  cancelRespawn()
  startAutoAttack()
})
</script>

<template>
  <div class="game-layout">
    <section class="panel">
      <h2>{{zone.name}}</h2>
      <div class="player-progression">
        <p>
          Niveau du joueur : <strong>{{playerLevel}}</strong>
        </p>
        <progress :value="xp" :max="xpRequired" aria-label="Experience du joueur"></progress>
        <p>{{xp}} / {{xpRequired}}</p>
      </div>
      <div class="stats-panel">
        <h3>Attributs</h3>
        <p>Points disponibles : <strong>{{statsPoints}}</strong></p>
        <p>Force : <strong>{{stregth}}</strong></p>
        <button type="button" :disabled="statsPoints <= 0" @click="increaseStrength()">
          +1 Force
        </button>
      </div>
      <div class="auto-panel">
        <h3>Attaques automatiques</h3>
        <p>
          DPS automatique : <strong>{{ autoDps }}</strong>
        </p>
        <button v-if="!autoUnlocked" type="button" :disabled="gold < autoUnlockPrice" @click="unlockAutoAttack()">
          Débloquer ({{autoUnlockPrice}} or)
        </button>
        <p v-else>Attaques automatiques actives !!</p>
      </div>
      <p>Victoire ici : <strong>{{zoneKills}}</strong></p>
      <progress :value="Math.min(zoneKills, 3)" :max="3"></progress>
      <button type="button" :disabled="!canAdvance" @click="advanceZone">
        Zone suivante (3 victoires, sans retour)
      </button>
      <p v-if="!hasNextZone">Dernière zone du prototype.</p>
      <h3>{{monster.name}}</h3>
      <p>Niveau {{monster.level}}</p>
      <p class="gold-balance">
        Or : <strong>{{ gold }}</strong>
      </p>
      <button class="monster-button" data-testid="attack" @click="attack()" type="button">
        <img :src="monster.image" :alt="monster.name" :style="{filter: 'hue-rotate(' + monster.hue + 'deg)'}"/>
        <span>Attaquer</span>
      </button>
      <p>Points de vie</p>
      <progress :value="health" :max="monster.maxHealth" aria-label="Points de vie du monstre"/>
      <p>{{health}} / {{monster.maxHealth}}</p>
      <p>Dégâts par clic : {{damage}}</p>

      <p v-if="isDead">Monstre vaincu !! + {{ monster.goldReward }}, Réapparition dans 2 secondes</p>

      <p>Nombre total de clics</p>
      <strong data-testid="monster">{{clicks}}</strong>

      <p>Monstres vaincus : <strong>{{kills}}</strong></p>

      <button @click="reset()" type="button">
        Réinitialiser
      </button>
    </section>
    <UpgradeShop :rank="upgradeRank" :gold="gold" @buy="buyUpgrade"/>
  </div>
</template>

<style scoped>
auto-panel {
  padding: 14px;
  margin: 16px 0;
  border: 1px solid #493747;
  border-radius: 10px;
  background: #211b29;
}
.auto-panel strong { color: #d4b77a; }


.stats-panel {
  padding: 12px;
  margin: 12px 0;
  border: 1px solid #493747;
  border-radius: 8px;
  background: #211b29;
}

.player-progression {
  padding: 12px;
  border: 1px solid #493747;
  border-radius: 8px;
  color: #d4b77a;
}
.player-progression progress {
  accent-color: #a855f7;
}
[data-testid="advance"] {
  margin: 8px 0 16px;
  padding: 10px 14px;
  border: 1px solid #d4b77a;
  border-radius: 8px;
  background: #211b29;
  color: #d4b77a;
}
[data-testid="advance"]:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.gold-balance {
  color: #d4b77a;
  font-size: 1.25rem;
  font-weight: 700;
}
.monster-button {
  display: grid;
  justify-items: center;
  gap: 12px;
  background: #17121e;
  color: #d4b77a;
  border: 1px solid #493747;
  cursor: pointer;
}
.monster-button img {
  width: 160px;
  height: 160px;
  image-rendering: pixelated;
}
.monster-button:hover { background: #30243c; }
.monster-button:active img { transform: scale(0.94); }
.monster-button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}
progress {
  width: 100%;
  max-width: 280px;
  height: 18px;
  accent-color: #dc3545;
}
[data-testid="defeated"] { color: #d4b77a; }

.game-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}
@media (max-width: 720px) {
  .game-layout { grid-template-columns: 1fr; }
}
</style>