<script setup>

import { ref, computed } from "vue";
import { getQuote } from "@/utils/upgradePricing.js";

const props = defineProps({
  gold: { type: Number, required: true },
  rank: { type: Number, required: true },
})

const emit = defineEmits(["buy"])
const modes = ["1", "10", "100", "MAX"]
const mode = ref("1")
const quote = computed(() => getQuote(props.rank, props.gold, mode.value))

function buy() {
  if (!quote.value.affordable) return
  emit("buy", mode.value)
}

</script>

<template>

  <section class="shop">
    <h2>Améliorations</h2>
    <div class="modes">
      <button v-for="item in modes" :key="item" :class="{active: mode === item}" type="button" @click="mode = item">
        {{item === "MAX" ? item: "x" + item}}
      </button>
    </div>

    <h3>Puissace de clic</h3>
    <p>Rang : <strong>{{rank}}</strong></p>
    <p>Bonus : {{quote.count}}dégâts</p>
    <p>Prix : <strong>{{quote.cost}}</strong></p>
    <button type="button" :disabled="!quote.affordable" @click="buy">
      Acheter
    </button>
    <p v-if="!quote.affordable">
      Achat Indisponible
    </p>
  </section>

</template>

<style scoped>

.shop {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  border: 1px solid #493747;
  border-radius: 10px;
  background: linear-gradient(145deg, #251d30, #18131f);
}

.shop h2 {
  font-size: 21px;
  color: #d4b77a;
}

.shop h3 {
  margin-top: 8px;
  color: #e7ddeb;
}

.shop p {
  color: #b4a1bf;
  font-size: 14px;
}

.shop strong {
  color: #d4b77a;
  font-size: 20px;
}

.modes {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.modes button {
  padding: 10px 5px;
  border: 1px solid #493747;
  background: #110e16;
  color: #b4a1bf;
}

.modes button.active {
  border-color: #d4b77a;
  background: #d4b77a20;
  color: #d4b77a;
  box-shadow: 0 0 12px #d4b77a15;
}

.shop > button {
  padding: 14px;
  background: linear-gradient(135deg, #947443, #4a3825);
  color: #fff0cf;
}

.shop > button:disabled {
  background: #302833;
  border-color: #493747;
  color: #9c8da8;
  opacity: 0.5;
}

</style>
