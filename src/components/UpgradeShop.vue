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
.shop { padding: 18px; border: 1px solid #493747;
  border-radius: 12px; background: #211b29; }
.modes { display: flex; flex-wrap: wrap; gap: 8px; }
.active { outline: 2px solid #d4b77a; }
button:disabled { opacity: 0.45; cursor: not-allowed; }
</style>
