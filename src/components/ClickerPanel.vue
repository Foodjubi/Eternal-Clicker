<script setup>
import {computed, ref} from "vue";
import { slime } from '../data/monsters.js'
import {getQuote} from "@/utils/upgradePricing.js";
import UpgradeShop from "@/components/UpgradeShop.vue";

const clicks = ref(0)
const monster = slime
const health = ref(monster.maxHealth)
const kills = ref(0)
const damage = computed(() => 2 + upgradeRank.value)
const respawnDelay = 2000
const gold = ref(0)
let respawnTimer = null
const upgradeRank = ref(0)
const isDead = computed(() => health.value === 0)

function cancelRespawn() {
  if(respawnTimer !== null){
    clearTimeout(respawnTimer)
    respawnTimer = null
  }
}

function attack(){
  if(isDead.value){ return }

  clicks.value++
  health.value = Math.max(0, health.value - damage.value)

  if(isDead.value){
    kills.value++
    gold.value += monster.goldReward
    respawnTimer = setTimeout(() => {
      health.value = monster.maxHealth
      respawnTimer = null
    }, respawnDelay)
  }
}

function reset() {
  cancelRespawn()

  kills.value = 0
  clicks.value = 0
  gold.value = 0
  upgradeRank.value = 0
  health.value = monster.maxHealth
}

function buyUpgrade(mode){
  if(!["1", "10", "100", "MAX"].includes(mode)) return
  const quote = getQuote(upgradeRank.value, gold.value, mode)
  if(!quote.affordable) return
  gold.value -= quote.cost
  upgradeRank.value += quote.count
}

</script>

<template>
  <div class="game-layout">
    <section class="panel">
      <h2>{{monster.name}}</h2>
      <p>{{monster.level}}</p>
      <p class="gold-balance">
        Or : <strong>{{ gold }}</strong>
      </p>
      <button class="monster-button" data-testid="attack" @click="attack()" type="button">
        <img :src="monster.image" :alt="monster.name"/>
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