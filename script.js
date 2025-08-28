document.addEventListener("DOMContentLoaded", () => {
  // --- Elementos do DOM ---
  const petMoodEl = document.getElementById("pet-mood")
  const moodImageEl = document.getElementById("mood-image")
  const petImageEl = document.getElementById("pet-image")
  const petImgEl = document.getElementById("pet-img")
  const petNameEl = document.getElementById("pet-name")

  const statusHungerEl = document.getElementById("status-hunger")
  const statusHappinessEl = document.getElementById("status-happiness")
  const statusEnergyEl = document.getElementById("status-energy")
  const statusCleanlinessEl = document.getElementById("status-cleanliness")
  const statusAgeEl = document.getElementById("status-age")
  const statusHealthEl = document.getElementById("status-health")

  const actionFeedBtn = document.getElementById("action-feed")
  const actionPlayBtn = document.getElementById("action-play")
  const actionSleepBtn = document.getElementById("action-sleep")
  const actionCleanBtn = document.getElementById("action-clean")
  const actionMinigamesBtn = document.getElementById("action-minigames")

  const saveGameBtn = document.getElementById("save-game-btn")
  const loadGameBtn = document.getElementById("load-game-btn")
  const resetGameBtn = document.getElementById("reset-game-btn")

  const messageBox = document.getElementById("message-box")
  const messageText = document.getElementById("message-text")
  const closeMessageBtn = document.getElementById("close-message-btn")
  const minigamesList = document.getElementById("minigames-list")
  const minigamesModal = document.getElementById("minigames-modal")
  const gameModal = document.getElementById("game-modal")
  const gameTitle = document.getElementById("game-title")
  const gameArea = document.getElementById("game-area")
  const gameScoreEl = document.getElementById("game-score")
  const closeGameBtn = document.getElementById("close-game-btn")
  const closeMinigamesBtn = document.getElementById("close-minigames-btn")

  // --- Welcome Modal Elements ---
  const welcomeModal = document.getElementById("welcome-modal")
  const startGameBtn = document.getElementById("start-game-btn")

  // --- Configurações do Jogo ---
  const GAME_INTERVAL_MS = 1000
  const AGE_INTERVAL_SECONDS = 10
  const MAX_STAT = 100
  const MIN_STAT = 0
  const LOW_STAT_THRESHOLD = 30

  // --- Definições do Pet (Evolução e Aparência) ---
  const PET_STAGES = [
    { name: "Ovo", image: "images/egg.png", minAge: 0, maxAge: 2 },
    { name: "Jacarézinho", image: "images/happy.png", minAge: 2, maxAge: 10 },
    { name: "Aligator", image: "images/adult-alligator.png", minAge: 10, maxAge: Number.POSITIVE_INFINITY },
  ]

  // --- Definições dos Humores ---
  const MOOD_IMAGES = {
    dead: "images/morto.png",
    sleeping: "images/sleep.png",
    sick: "images/sick.png",
    veryHappy: "images/veryHappy.png",
    happy: "images/happy.png",
    neutral: "images/neutral.png",
    sad: "images/sad.png",
    verySad: "images/verySad.png",
  }

  const MINI_GAMES = [
    {
      id: "hunt",
      name: "Caça ao Peixe",
      description: "Clique nos peixes que aparecem!",
      rewards: { happiness: 15, energy: 10 },
      icon: "🐟",
    },
    {
      id: "swim",
      name: "Corrida Aquática",
      description: "Use as setas para nadar!",
      rewards: { energy: 20, happiness: 10 },
      icon: "🏊",
    },
    {
      id: "sunbath",
      name: "Banho de Sol",
      description: "Mantenha a temperatura ideal!",
      rewards: { health: 25, cleanliness: 15 },
      icon: "☀️",
    },
  ]

  // --- Estado do Tamagotchi ---
  let tamagotchi = {
    name: "Ovo",
    hunger: MAX_STAT,
    happiness: MAX_STAT,
    energy: MAX_STAT,
    cleanliness: MAX_STAT,
    health: MAX_STAT,
    ageDays: 0,
    lastUpdateTime: Date.now(),
    isSleeping: false,
    isSick: false,
    isAlive: true,
  }

  let gameIntervalId = null
  let ageCounter = 0
  let currentGame = null
  let gameScore = 0
  let gameActive = false

  // --- Funções Auxiliares ---

  function showMessage(message) {
    messageText.textContent = message
    messageBox.style.display = "flex"
  }

  function hideMessage() {
    messageBox.style.display = "none"
  }

  function updateDisplay() {
    petNameEl.textContent = tamagotchi.name
    petImgEl.src = getPetImage()
    moodImageEl.src = getPetMoodImage()

    statusHungerEl.textContent = `${tamagotchi.hunger}%`
    statusHappinessEl.textContent = `${tamagotchi.happiness}%`
    statusEnergyEl.textContent = `${tamagotchi.energy}%`
    statusCleanlinessEl.textContent = `${tamagotchi.cleanliness}%`
    statusAgeEl.textContent = `${tamagotchi.ageDays} dias`
    statusHealthEl.textContent = `${tamagotchi.health}%`

    statusHungerEl.classList.toggle("low", tamagotchi.hunger < LOW_STAT_THRESHOLD)
    statusHappinessEl.classList.toggle("low", tamagotchi.happiness < LOW_STAT_THRESHOLD)
    statusEnergyEl.classList.toggle("low", tamagotchi.energy < LOW_STAT_THRESHOLD)
    statusCleanlinessEl.classList.toggle("low", tamagotchi.cleanliness < LOW_STAT_THRESHOLD)
    statusHealthEl.classList.toggle("low", tamagotchi.health < LOW_STAT_THRESHOLD)

    actionSleepBtn.disabled = tamagotchi.isSleeping
    actionFeedBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping
    actionPlayBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping
    actionCleanBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping
    actionMinigamesBtn.disabled = !tamagotchi.isAlive || tamagotchi.isSleeping
  }

  function getPetImage() {
    if (!tamagotchi.isAlive) return "images/morto.png"
    if (tamagotchi.isSleeping) return "images/sleep.png"

    for (const stage of PET_STAGES) {
      if (tamagotchi.ageDays >= stage.minAge && tamagotchi.ageDays < stage.maxAge) {
        return stage.image
      }
    }
    return PET_STAGES[0].image
  }

  function getPetMoodImage() {
    if (!tamagotchi.isAlive) return MOOD_IMAGES.dead
    if (tamagotchi.isSleeping) return MOOD_IMAGES.sleeping
    if (tamagotchi.isSick) return MOOD_IMAGES.sick

    const avgHappiness = (tamagotchi.hunger + tamagotchi.happiness + tamagotchi.energy + tamagotchi.cleanliness) / 4

    if (avgHappiness > 80) return MOOD_IMAGES.veryHappy
    if (avgHappiness > 60) return MOOD_IMAGES.happy
    if (avgHappiness > 40) return MOOD_IMAGES.neutral
    if (avgHappiness > 20) return MOOD_IMAGES.sad
    return MOOD_IMAGES.verySad
  }

  function clampStat(stat) {
    return Math.max(MIN_STAT, Math.min(MAX_STAT, stat))
  }

  function performAction(actionType) {
    if (!tamagotchi.isAlive) {
      showMessage("Seu Tamagotchi não está mais vivo.")
      return
    }
    if (tamagotchi.isSleeping) {
      showMessage("Seu Tamagotchi está dormindo.")
      return
    }

    switch (actionType) {
      case "feed":
        if (tamagotchi.hunger === MAX_STAT) {
          showMessage("Seu Tamagotchi não está com fome.")
          return
        }
        tamagotchi.hunger = clampStat(tamagotchi.hunger + 20)
        tamagotchi.happiness = clampStat(tamagotchi.happiness + 5)
        showMessage("Você alimentou seu Tamagotchi!")
        break
      case "play":
        if (tamagotchi.happiness === MAX_STAT) {
          showMessage("Seu Tamagotchi já está muito feliz.")
          return
        }
        tamagotchi.happiness = clampStat(tamagotchi.happiness + 25)
        tamagotchi.energy = clampStat(tamagotchi.energy - 10)
        showMessage("Você brincou com seu Tamagotchi!")
        break
      case "sleep":
        if (tamagotchi.energy === MAX_STAT) {
          showMessage("Seu Tamagotchi não está com sono.")
          return
        }
        tamagotchi.isSleeping = true
        petImageEl.style.transform = "scale(0.8)"
        showMessage("Seu Tamagotchi foi dormir.")
        break
      case "clean":
        if (tamagotchi.cleanliness === MAX_STAT) {
          showMessage("Seu Tamagotchi já está limpo.")
          return
        }
        tamagotchi.cleanliness = MAX_STAT
        tamagotchi.happiness = clampStat(tamagotchi.happiness + 10)
        showMessage("Você limpou seu Tamagotchi!")
        break
    }
    updateDisplay()
    saveGame()
  }

  function gameLoop() {
    if (!tamagotchi.isAlive) {
      clearInterval(gameIntervalId)
      gameIntervalId = null
      return
    }

    ageCounter++
    if (ageCounter >= AGE_INTERVAL_SECONDS) {
      tamagotchi.ageDays++
      ageCounter = 0
      const currentStage = PET_STAGES.find(
        (stage) => tamagotchi.ageDays >= stage.minAge && tamagotchi.ageDays < stage.maxAge,
      )
      if (currentStage && tamagotchi.name !== currentStage.name) {
        tamagotchi.name = currentStage.name
        showMessage(`Seu Tamagotchi evoluiu para a fase ${currentStage.name}!`)
      }
    }

    if (!tamagotchi.isSleeping) {
      tamagotchi.hunger = clampStat(tamagotchi.hunger - 2)
      tamagotchi.happiness = clampStat(tamagotchi.happiness - 1)
      tamagotchi.energy = clampStat(tamagotchi.energy - 1)
      tamagotchi.cleanliness = clampStat(tamagotchi.cleanliness - 0.5)
    } else {
      tamagotchi.energy = clampStat(tamagotchi.energy + 5)
      tamagotchi.happiness = clampStat(tamagotchi.happiness + 2)
      tamagotchi.health = clampStat(tamagotchi.health + 1)

      if (tamagotchi.energy >= MAX_STAT) {
        tamagotchi.isSleeping = false
        petImageEl.style.transform = "scale(1)"
        showMessage("Seu Tamagotchi acordou!")
      }
    }

    let healthPenalty = 0
    if (tamagotchi.hunger < LOW_STAT_THRESHOLD) healthPenalty += 5
    if (tamagotchi.happiness < LOW_STAT_THRESHOLD) healthPenalty += 3
    if (tamagotchi.energy < LOW_STAT_THRESHOLD) healthPenalty += 2
    if (tamagotchi.cleanliness < LOW_STAT_THRESHOLD) healthPenalty += 4

    tamagotchi.health = clampStat(tamagotchi.health - healthPenalty)

    if (!tamagotchi.isSick && tamagotchi.health < LOW_STAT_THRESHOLD && Math.random() < 0.05) {
      tamagotchi.isSick = true
      showMessage("Seu Tamagotchi ficou doente! Cuide bem dele.")
    } else if (tamagotchi.isSick && tamagotchi.health >= LOW_STAT_THRESHOLD + 20) {
      tamagotchi.isSick = false
      showMessage("Seu Tamagotchi se recuperou da doença!")
    }

    if (tamagotchi.health <= MIN_STAT) {
      tamagotchi.isAlive = false
      showMessage("Seu Tamagotchi faleceu... 😢")
      clearInterval(gameIntervalId)
      gameIntervalId = null
      updateDisplay()
      saveGame()
      return
    }

    updateDisplay()
    saveGame()
  }

  function saveGame() {
    localStorage.setItem("tamagotchiSave", JSON.stringify(tamagotchi))
  }

  function loadGame() {
    const savedState = localStorage.getItem("tamagotchiSave")
    if (savedState) {
      const loadedTamagotchi = JSON.parse(savedState)
      Object.assign(tamagotchi, loadedTamagotchi)
      tamagotchi.lastUpdateTime = Date.now()

      if (tamagotchi.isSleeping) {
        petImageEl.style.transform = "scale(0.8)"
      } else {
        petImageEl.style.transform = "scale(1)"
      }

      showMessage("Jogo carregado com sucesso!")
      updateDisplay()
      startGameLoop()
    } else {
      showMessage("Nenhum jogo salvo encontrado.")
    }
  }

  function resetGame() {
    if (confirm("Tem certeza que deseja reiniciar o jogo? Todo o progresso será perdido!")) {
      clearInterval(gameIntervalId)
      gameIntervalId = null
      tamagotchi = {
        name: "Ovo",
        hunger: MAX_STAT,
        happiness: MAX_STAT,
        energy: MAX_STAT,
        cleanliness: MAX_STAT,
        health: MAX_STAT,
        ageDays: 0,
        lastUpdateTime: Date.now(),
        isSleeping: false,
        isSick: false,
        isAlive: true,
      }
      ageCounter = 0
      localStorage.removeItem("tamagotchiSave")
      petImageEl.style.transform = "scale(1)"
      showMessage("Jogo reiniciado!")
      updateDisplay()
      startGameLoop()
    }
  }

  function startGameLoop() {
    if (gameIntervalId) {
      clearInterval(gameIntervalId)
    }
    gameIntervalId = setInterval(gameLoop, GAME_INTERVAL_MS)
  }

  // --- Funções dos Mini-Jogos ---
  function startMiniGame(gameId) {
    currentGame = gameId
    gameScore = 0
    gameActive = true

    const game = MINI_GAMES.find((g) => g.id === gameId)
    gameTitle.textContent = `${game.icon} ${game.name}`
    gameScoreEl.textContent = `Pontuação: ${gameScore}`

    // Hide minigames modal and show game modal
    minigamesModal.style.display = "none"
    gameModal.style.display = "flex"

    switch (gameId) {
      case "hunt":
        startFishHuntGame()
        break
      case "swim":
        startSwimGame()
        break
      case "sunbath":
        startSunbathGame()
        break
    }
  }

  function startFishHuntGame() {
    gameArea.innerHTML = `
      <div style="position: relative; width: 100%; height: 200px; background: linear-gradient(to bottom, #87CEEB, #4682B4); border-radius: 10px; overflow: hidden;">
        <div id="fish-container" style="position: relative; width: 100%; height: 100%;"></div>
        <div style="position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); color: white; font-weight: bold;">
          Clique nos peixes! 🐊
        </div>
      </div>
    `

    const fishContainer = document.getElementById("fish-container")
    const fishInterval = setInterval(() => {
      if (!gameActive) {
        clearInterval(fishInterval)
        return
      }

      const fish = document.createElement("div")
      fish.innerHTML = "🐟"
      fish.style.position = "absolute"
      fish.style.fontSize = "24px"
      fish.style.cursor = "pointer"
      fish.style.left = Math.random() * 80 + "%"
      fish.style.top = Math.random() * 70 + "%"
      fish.style.transition = "all 0.3s ease"

      fish.addEventListener("click", () => {
        gameScore += 10
        gameScoreEl.textContent = `Pontuação: ${gameScore}`
        fish.remove()
      })

      fishContainer.appendChild(fish)

      setTimeout(() => {
        if (fish.parentNode) fish.remove()
      }, 2000)
    }, 1000)

    setTimeout(() => {
      gameActive = false
      clearInterval(fishInterval)
      endGame()
    }, 15000)
  }

  function startSwimGame() {
    gameArea.innerHTML = `
      <div style="position: relative; width: 100%; height: 200px; background: linear-gradient(to right, #87CEEB, #4682B4); border-radius: 10px; overflow: hidden;">
        <div id="swimmer" style="position: absolute; top: 50%; left: 10px; transform: translateY(-50%); font-size: 24px;">🐊</div>
        <div id="obstacles" style="position: relative; width: 100%; height: 100%;"></div>
        <div style="position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%); color: white; font-weight: bold;">
          Use ↑↓ para desviar dos obstáculos!
        </div>
      </div>
    `

    const swimmer = document.getElementById("swimmer")
    const obstacles = document.getElementById("obstacles")
    let swimmerPos = 50

    function moveSwimmer(direction) {
      if (direction === "up" && swimmerPos > 20) {
        swimmerPos -= 20
      } else if (direction === "down" && swimmerPos < 80) {
        swimmerPos += 20
      }
      swimmer.style.top = swimmerPos + "%"
    }

    document.addEventListener("keydown", (e) => {
      if (!gameActive) return
      if (e.key === "ArrowUp") moveSwimmer("up")
      if (e.key === "ArrowDown") moveSwimmer("down")
    })

    const obstacleInterval = setInterval(() => {
      if (!gameActive) {
        clearInterval(obstacleInterval)
        return
      }

      const obstacle = document.createElement("div")
      obstacle.innerHTML = "🪨"
      obstacle.style.position = "absolute"
      obstacle.style.fontSize = "20px"
      obstacle.style.right = "0px"
      obstacle.style.top = Math.random() * 80 + "%"
      obstacle.style.transition = "right 3s linear"

      obstacles.appendChild(obstacle)

      setTimeout(() => {
        obstacle.style.right = "100%"
      }, 100)

      setTimeout(() => {
        if (obstacle.parentNode) {
          obstacle.remove()
          gameScore += 5
          gameScoreEl.textContent = `Pontuação: ${gameScore}`
        }
      }, 3000)
    }, 1500)

    setTimeout(() => {
      gameActive = false
      clearInterval(obstacleInterval)
      endGame()
    }, 20000)
  }

  function startSunbathGame() {
    gameArea.innerHTML = `
      <div style="position: relative; width: 100%; height: 200px; background: linear-gradient(to bottom, #FFD700, #FFA500); border-radius: 10px;">
        <div style="position: absolute; top: 20px; left: 50%; transform: translateX(-50%); font-size: 30px;">☀️</div>
        <div id="temperature-bar" style="position: absolute; top: 60px; left: 50%; transform: translateX(-50%); width: 200px; height: 20px; background: #ddd; border-radius: 10px;">
          <div id="temperature-fill" style="width: 50%; height: 100%; background: #4CAF50; border-radius: 10px; transition: all 0.3s;"></div>
        </div>
        <div style="position: absolute; top: 90px; left: 50%; transform: translateX(-50%); color: white; font-weight: bold;">
          Mantenha na zona verde!
        </div>
        <div style="position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%); font-size: 24px;">🐊</div>
        <button id="cool-btn" style="position: absolute; bottom: 10px; left: 20px; padding: 5px 10px;">❄️ Esfriar</button>
        <button id="warm-btn" style="position: absolute; bottom: 10px; right: 20px; padding: 5px 10px;">🔥 Aquecer</button>
      </div>
    `

    let temperature = 50
    const temperatureFill = document.getElementById("temperature-fill")
    const coolBtn = document.getElementById("cool-btn")
    const warmBtn = document.getElementById("warm-btn")

    function updateTemperature() {
      temperatureFill.style.width = temperature + "%"
      if (temperature >= 40 && temperature <= 60) {
        temperatureFill.style.background = "#4CAF50"
        gameScore += 2
      } else {
        temperatureFill.style.background = "#f44336"
      }
      gameScoreEl.textContent = `Pontuação: ${gameScore}`
    }

    coolBtn.addEventListener("click", () => {
      if (gameActive && temperature > 0) {
        temperature -= 10
        updateTemperature()
      }
    })

    warmBtn.addEventListener("click", () => {
      if (gameActive && temperature < 100) {
        temperature += 10
        updateTemperature()
      }
    })

    const tempInterval = setInterval(() => {
      if (!gameActive) {
        clearInterval(tempInterval)
        return
      }
      temperature += Math.random() > 0.5 ? 3 : -3
      temperature = Math.max(0, Math.min(100, temperature))
      updateTemperature()
    }, 1000)

    setTimeout(() => {
      gameActive = false
      clearInterval(tempInterval)
      endGame()
    }, 20000)
  }

  function endGame() {
    gameActive = false
    const game = MINI_GAMES.find((g) => g.id === currentGame)

    // Apply rewards based on score
    const multiplier = Math.max(1, Math.floor(gameScore / 50))
    Object.keys(game.rewards).forEach((stat) => {
      tamagotchi[stat] = clampStat(tamagotchi[stat] + game.rewards[stat] * multiplier)
    })

    updateDisplay()
    saveGame()

    setTimeout(() => {
      showMessage(`Jogo finalizado! Pontuação: ${gameScore}. Seu jacaré ficou mais feliz!`)
      gameModal.style.display = "none"
    }, 1000)
  }

  function showMinigames() {
    if (!minigamesList) return

    minigamesList.innerHTML = ""

    MINI_GAMES.forEach((game) => {
      const gameItem = document.createElement("button")
      gameItem.className = "minigame-item"

      gameItem.innerHTML = `
        <div class="minigame-title">${game.icon} ${game.name}</div>
        <div class="minigame-description">${game.description}</div>
      `

      gameItem.addEventListener("click", () => startMiniGame(game.id))
      minigamesList.appendChild(gameItem)
    })

    if (minigamesModal) {
      minigamesModal.style.display = "flex"
    }
  }

  // --- Welcome Modal Functions ---
  function showWelcomeModal() {
    welcomeModal.style.display = "flex"
  }

  function hideWelcomeModal() {
    welcomeModal.style.display = "none"
  }

  // --- Event Listeners ---
  actionFeedBtn.addEventListener("click", () => performAction("feed"))
  actionPlayBtn.addEventListener("click", () => performAction("play"))
  actionSleepBtn.addEventListener("click", () => performAction("sleep"))
  actionCleanBtn.addEventListener("click", () => performAction("clean"))

  saveGameBtn.addEventListener("click", saveGame)
  loadGameBtn.addEventListener("click", loadGame)
  resetGameBtn.addEventListener("click", resetGame)

  closeMessageBtn.addEventListener("click", hideMessage)
  messageBox.addEventListener("click", (e) => {
    if (e.target === messageBox) {
      hideMessage()
    }
  })

  // --- Welcome Modal Event Listeners ---
  if (startGameBtn) {
    startGameBtn.addEventListener("click", () => {
      hideWelcomeModal()
      showMessage("Bem-vindo ao pântano! Cuide bem do seu jacaré! 🐊")
    })
  }

  welcomeModal.addEventListener("click", (e) => {
    if (e.target === welcomeModal) {
      hideWelcomeModal()
      showMessage("Bem-vindo ao pântano! Cuide bem do seu jacaré! 🐊")
    }
  })

  if (actionMinigamesBtn) {
    actionMinigamesBtn.addEventListener("click", showMinigames)
  }

  if (closeMinigamesBtn) {
    closeMinigamesBtn.addEventListener("click", () => {
      minigamesModal.style.display = "none"
    })
  }

  if (closeGameBtn) {
    closeGameBtn.addEventListener("click", () => {
      gameActive = false
      gameModal.style.display = "none"
    })
  }

  minigamesModal.addEventListener("click", (e) => {
    if (e.target === minigamesModal) {
      minigamesModal.style.display = "none"
    }
  })

  gameModal.addEventListener("click", (e) => {
    if (e.target === gameModal) {
      gameActive = false
      gameModal.style.display = "none"
    }
  })

  // --- Inicialização ---
  const hasVisited = localStorage.getItem("tamagotchiVisited")
  if (!hasVisited) {
    localStorage.setItem("tamagotchiVisited", "true")
    showWelcomeModal()
  } else {
    loadGame()
  }

  if (!gameIntervalId) {
    updateDisplay()
    startGameLoop()
  }
})
