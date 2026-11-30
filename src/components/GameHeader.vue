<script setup>

</script>

<template>
  <header class="game-header">
    <h1>Eternal Clicker</h1>
    <p>L'éternité commence par un clic.</p>
    <small>Foodjubi . v0.1-dev</small>
  </header>
</template>


<style scoped>

.game-header {
  text-align: center;
  padding: 25px 10px 35px;
}

h1 {
  margin: 0;
  color: #d4b77a;
  font-family: Georgia, serif;
  font-size: clamp(30px, 5vw, 48px);
  letter-spacing: 5px;
  text-transform: uppercase;
  text-shadow: 0 0 30px #d4b77a35;
}

p {
  margin-top: 10px;
  font-size: 13px;
  letter-spacing: 2px;
  color: #b4a1bf;
}

small {
  display: block;
  margin-top: 12px;
  font-size: 10px;
  letter-spacing: 3px;
  color: #756780;
}

</style>
