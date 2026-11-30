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

onMounted(startAutoAttack)
onUnmounted(() => {
  cancelRespawn()
  stopAutoAttack()
})

const activeTab = ref("shop")
</script>


<template>
  <div class="game-layout">

    <section class="player-hud">
      <div class="hud-values">
        <div class="hud-item">
          <span>NIVEAU</span>
          <strong>{{ playerLevel }}</strong>
        </div>

        <div class="hud-item">
          <span>OR</span>
          <strong data-testid="gold">{{ gold }}</strong>
        </div>

        <div class="hud-item">
          <span>VICTOIRES</span>
          <strong data-testid="kills">{{ kills }}</strong>
        </div>
      </div>

      <div class="xp-bar">
        <progress :value="xp" :max="xpRequired"></progress>
        <small>{{ xp }} / {{ xpRequired }} XP</small>
      </div>
    </section>

    <section class="monster-arena" :class="zone.id">

      <div class="zone-label">
        {{ zone.name }}
      </div>

      <h2 data-testid="monster">{{ monster.name }}</h2>
      <p class="monster-level">Niveau {{ monster.level }}</p>

      <button
          class="monster-button"
          :class="{ defeated: isDead }"
          data-testid="attack"
          :disabled="isDead"
          @click="attack"
          type="button"
      >
        <img
            :src="monster.image"
            :alt="monster.name"
            :style="{
                        filter: 'hue-rotate(' + monster.hue + 'deg)'
                    }"
        />
      </button>

      <div class="health-container">
        <progress
            :value="health"
            :max="monster.maxHealth"
        ></progress>

        <span data-testid="health">
                    {{ health }} / {{ monster.maxHealth }} PV
                </span>
      </div>

      <p v-if="isDead" class="victory-message">
        Monstre vaincu ! +{{ monster.goldReward }} or
      </p>

      <p v-else class="attack-hint">
        Clique sur le monstre pour attaquer
      </p>

      <div class="zone-progress">
        Progression : {{ Math.min(zoneKills, 3) }} / 3
      </div>

    </section>

    <section class="combat-stats">
      <div class="stat-card">
        <span>⚔️ Dégâts</span>
        <strong data-testid="damage">{{ damage }}</strong>
      </div>

      <div class="stat-card">
        <span>⚡ DPS</span>
        <strong>{{ autoDps }}</strong>
      </div>

      <div class="stat-card">
        <span>💪 Force</span>
        <strong>{{ stregth }}</strong>
      </div>
    </section>

    <nav class="game-navigation">
      <button
          :class="{ selected: activeTab === 'shop' }"
          @click="activeTab = 'shop'"
      >
        🛒 Boutique
      </button>

      <button
          :class="{ selected: activeTab === 'attributes' }"
          @click="activeTab = 'attributes'"
      >
        👤 Attributs
      </button>

      <button
          :class="{ selected: activeTab === 'zones' }"
          @click="activeTab = 'zones'"
      >
        🗺️ Zones
      </button>

      <button
          :class="{ selected: activeTab === 'stats' }"
          @click="activeTab = 'stats'"
      >
        📊 Statistiques
      </button>
    </nav>

    <section class="content-panel">

      <div v-show="activeTab === 'shop'">
        <UpgradeShop
            :rank="upgradeRank"
            :gold="gold"
            @buy="buyUpgrade"
        />

        <div class="auto-panel">
          <h3>⚡ Attaques automatiques</h3>

          <p>DPS : {{ autoDps }}</p>

          <button
              v-if="!autoUnlocked"
              :disabled="gold < autoUnlockPrice"
              @click="unlockAutoAttack"
          >
            Débloquer — {{ autoUnlockPrice }} or
          </button>

          <p v-else class="success-text">
            Attaques automatiques actives
          </p>
        </div>
      </div>

      <div v-show="activeTab === 'attributes'">
        <h2>Attributs du joueur</h2>

        <p class="available-points">
          Points disponibles : {{ statsPoints }}
        </p>

        <div class="attribute-row">
          <div>
            <h3>💪 Force</h3>
            <small>+1 dégât par point investi</small>
          </div>

          <strong>{{ stregth }}</strong>

          <button
              :disabled="statsPoints <= 0"
              @click="increaseStrength"
          >
            +1
          </button>
        </div>
      </div>

      <div v-show="activeTab === 'zones'">
        <h2>Carte du monde</h2>

        <div
            v-for="(item, index) in zones"
            :key="item.id"
            class="zone-card"
            :class="{ current: index === zoneIndex }"
        >
          <strong>{{ item.name }}</strong>

          <small v-if="index === zoneIndex">
            Zone actuelle
          </small>

          <small v-else-if="index < zoneIndex">
            Terminée
          </small>

          <small v-else>
            Verrouillée
          </small>
        </div>

        <button data-testid="advance" :disabled="!canAdvance" @click="advanceZone" >
          Zone suivante
        </button>

        <p v-if="!hasNextZone">
          Dernière zone disponible
        </p>
      </div>

      <div v-show="activeTab === 'stats'">
        <h2>Statistiques générales</h2>

        <div class="detail-row">
          <span>Clics effectués</span>
          <strong data-testid="counter">{{ clicks }}</strong>
        </div>

        <div class="detail-row">
          <span>Monstres vaincus</span>
          <strong>{{ kills }}</strong>
        </div>

        <div class="detail-row">
          <span>Niveau du joueur</span>
          <strong>{{ playerLevel }}</strong>
        </div>

        <button
            class="reset-button"
            data-testid="reset"
            @click="reset"
        >
          Réinitialiser la partie
        </button>
      </div>

    </section>

  </div>
</template>



<style scoped>

.game-layout {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Interface du joueur */

.player-hud {
  padding: 20px;
  background: linear-gradient(145deg, #211929, #151019);
  border: 1px solid #806b45;
  border-radius: 12px;
  box-shadow: 0 8px 30px #00000050;
}

.hud-values {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.hud-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.hud-item span {
  font-size: 11px;
  letter-spacing: 2px;
  color: #9c8da8;
}

.hud-item strong {
  color: #d4b77a;
  font-size: 30px;
}

.xp-bar {
  margin-top: 20px;
  text-align: center;
}

.xp-bar progress {
  height: 8px;
}

.xp-bar progress::-webkit-progress-value {
  background: linear-gradient(90deg, #6d28d9, #c084fc);
}

.xp-bar progress::-moz-progress-bar {
  background: linear-gradient(90deg, #6d28d9, #c084fc);
}

.xp-bar small {
  color: #b4a1bf;
  font-size: 11px;
}

/* Arène de combat */

.monster-arena {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 420px;
  padding: 28px 20px;
  gap: 12px;
  border: 1px solid #493747;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: inset 0 0 60px #00000070;
}

.forest {
  background:
      radial-gradient(ellipse at center, #456c3545, transparent 65%),
      linear-gradient(145deg, #17271c, #0d1614);
}

.swamp {
  background:
      radial-gradient(ellipse at center, #0d948850, transparent 65%),
      linear-gradient(145deg, #12312c, #0b1518);
}

.ruins {
  background:
      radial-gradient(ellipse at center, #a855f740, transparent 65%),
      linear-gradient(145deg, #2c203c, #130e20);
}

.zone-label {
  color: #d4b77a;
  font-size: 12px;
  letter-spacing: 4px;
  text-transform: uppercase;
}

.monster-arena h2 {
  color: #f0e5d3;
  font-size: 25px;
}

.monster-level {
  color: #9c8da8;
  font-size: 13px;
}

/* Monstre */

.monster-button {
  position: relative;
  display: grid;
  place-items: center;
  width: 230px;
  height: 230px;
  margin: 10px 0;
  background: transparent;
  border: none;
  box-shadow: none;
  -webkit-tap-highlight-color: transparent;
}

.monster-button::before {
  content: "";
  position: absolute;
  bottom: 10px;
  width: 155px;
  height: 24px;
  border-radius: 50%;
  background: #00000070;
  filter: blur(7px);
}

.monster-button img {
  position: relative;
  width: 190px;
  height: 190px;
  object-fit: contain;
  image-rendering: pixelated;
  animation: floating 3s ease-in-out infinite;
  transition: transform 0.1s ease;
}

.monster-button:hover:not(:disabled) {
  background: transparent;
  box-shadow: none;
  transform: none;
}

.monster-button:active:not(:disabled) img {
  animation: none;
  transform: scale(0.88);
}

.monster-button.defeated {
  opacity: 0.2;
}

@keyframes floating {
  0%, 100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-9px);
  }
}

/* Barre de vie */

.health-container {
  position: relative;
  width: min(100%, 400px);
  height: 24px;
  border: 1px solid #805044;
  border-radius: 6px;
  overflow: hidden;
}

.health-container progress {
  display: block;
  width: 100%;
  max-width: none;
  height: 100%;
  margin: 0;
  border-radius: 0;
}

.health-container span {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  color: white;
  font-size: 12px;
  font-weight: bold;
  text-shadow: 1px 1px 3px black;
}

.victory-message {
  color: #d4b77a;
  font-weight: bold;
}

.attack-hint {
  color: #9c8da8;
  font-size: 12px;
}

.zone-progress {
  padding: 7px 15px;
  border: 1px solid #d4b77a35;
  border-radius: 6px;
  background: #00000030;
  color: #b4a1bf;
  font-size: 12px;
}

/* Statistiques de combat */

.combat-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  border: 1px solid #493747;
  border-radius: 10px;
  background: linear-gradient(145deg, #251d30, #18131f);
}

.stat-card span {
  color: #b4a1bf;
  font-size: 13px;
}

.stat-card strong {
  color: #d4b77a;
  font-size: 26px;
}

/* Navigation */

.game-navigation {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
  padding: 6px;
  border: 1px solid #493747;
  border-radius: 10px;
  background: #151019;
}

.game-navigation button {
  background: transparent;
  border-color: transparent;
  color: #9c8da8;
  font-size: 14px;
}

.game-navigation button.selected {
  background: linear-gradient(145deg, #493747, #2b2132);
  border-color: #806b45;
  color: #d4b77a;
}

/* Contenu des onglets */

.content-panel {
  min-height: 220px;
  padding: 24px;
  border: 1px solid #493747;
  border-radius: 12px;
  background: #18131f;
}

.content-panel h2 {
  font-size: 21px;
  margin-bottom: 20px;
}

.auto-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 14px;
  padding: 20px;
  border: 1px solid #493747;
  border-radius: 10px;
  background: #211929;
}

.success-text {
  color: #78c990;
}

.available-points {
  margin-bottom: 20px;
  color: #d4b77a;
}

.attribute-row {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 18px;
  background: #211929;
  border: 1px solid #493747;
  border-radius: 8px;
}

.attribute-row div {
  flex: 1;
}

.attribute-row small {
  color: #9c8da8;
}

.attribute-row strong {
  font-size: 24px;
  color: #d4b77a;
}

.zone-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  margin-bottom: 10px;
  border: 1px solid #493747;
  border-radius: 8px;
  background: #211929;
}

.zone-card.current {
  border-color: #d4b77a;
  background: #d4b77a12;
}

.zone-card small {
  color: #9c8da8;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  padding: 15px 0;
  border-bottom: 1px solid #493747;
}

.reset-button {
  margin-top: 24px;
  border-color: #a83949;
  color: #ff8290;
  background: #391c26;
}

/* Adaptation téléphone */

@media (max-width: 600px) {
  .monster-arena {
    min-height: 360px;
    padding: 20px 10px;
  }

  .monster-button {
    width: 190px;
    height: 190px;
  }

  .monster-button img {
    width: 160px;
    height: 160px;
  }

  .game-navigation {
    grid-template-columns: repeat(2, 1fr);
  }

  .game-navigation button {
    font-size: 12px;
    padding: 10px;
  }

  .content-panel {
    padding: 14px;
  }

  .stat-card {
    padding: 12px 5px;
  }

  .stat-card span {
    font-size: 11px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .monster-button img {
    animation: none;
  }
}

</style>
