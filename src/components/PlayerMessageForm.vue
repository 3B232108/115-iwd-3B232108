<script setup>
import { ref } from 'vue'

defineProps({ gameOptions: { type: Array, default: () => [] } })

const key = 'blackcat:v3:notes'
const nickname = ref('')
const favoriteGame = ref('')
const message = ref('')
const confirmed = ref(false)
const error = ref('')

function readNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? '[]')
    return Array.isArray(saved) ? saved.filter(note => typeof note?.name === 'string' && typeof note?.text === 'string') : []
  } catch {
    return []
  }
}

const notes = ref(readNotes())

function handleSubmit() {
  error.value = ''
  confirmed.value = false
  const name = nickname.value.trim()
  const text = message.value.trim()
  if (!name || !text) {
    error.value = '請填寫暱稱與留言內容。'
    return
  }
  const updated = [{ name, text, game: favoriteGame.value }, ...readNotes()].slice(0, 20)
  try {
    localStorage.setItem(key, JSON.stringify(updated))
  } catch {
    error.value = '瀏覽器無法儲存留言，請確認儲存空間或隱私設定。'
    return
  }
  notes.value = updated
  message.value = ''
  confirmed.value = true
}
</script>

<template>
  <form class="arcade-form" @submit.prevent="handleSubmit" novalidate>
    <div class="form-grid">
      <div class="form-field">
        <label for="player-nickname">暱稱 <span class="required-mark" aria-hidden="true">*</span></label>
        <input id="player-nickname" v-model="nickname" autocomplete="nickname" maxlength="30" required>
      </div>
      <div class="form-field">
        <label for="player-game">遊戲</label>
        <select id="player-game" v-model="favoriteGame">
          <option value="">請選擇</option>
          <option v-for="game in gameOptions" :key="game" :value="game">{{ game }}</option>
        </select>
      </div>
      <div class="form-field">
        <label for="player-message">留言內容 <span class="required-mark" aria-hidden="true">*</span></label>
        <textarea id="player-message" v-model="message" rows="3" maxlength="400" required></textarea>
      </div>
    </div>
    <p v-if="error" class="form-feedback form-feedback-error" role="alert">{{ error }}</p>
    <p v-if="confirmed" class="form-feedback form-feedback-success" role="status">留言已儲存在這個瀏覽器。</p>
    <button type="submit" class="arcade-button">儲存留言</button>
  </form>
  <details v-if="notes.length" class="notes-details">
    <summary>本機留言（{{ notes.length }}）</summary>
    <ul class="saved-notes">
      <li v-for="(note, index) in notes" :key="index">
        <strong>{{ note.name }}</strong><span v-if="note.game"> · {{ note.game }}</span>
        <p>{{ note.text }}</p>
      </li>
    </ul>
  </details>
</template>
