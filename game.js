/* -------- SPRITES -------- */

const spriteMorango = new Image()
spriteMorango.src = "moranguinho.png"

const spriteLaranja = new Image()
spriteLaranja.src = "laranjinha.png"

const spriteAmeixa = new Image()
spriteAmeixa.src = "ameixinha.png"


/* -------- FUNDO -------- */

const fundo = new Image()
fundo.src = "fundo.png"

let fundoX = 0
let velocidadeFundo = 5


/* -------- SONS -------- */

const musica = new Audio("musica.mp3")
musica.loop = true
musica.volume = 0.5

const somFruta = new Audio("fruta.mp3")


/* -------- TROCAR TELAS -------- */

function abrirPersonagem(){
  document.getElementById("inicio").classList.remove("ativa")
  document.getElementById("personagem").classList.add("ativa")
}


/* -------- PERSONAGEM -------- */

let personagem = "morango"

function selecionar(p){
  personagem = p
  document.getElementById("personagem").classList.remove("ativa")
  document.getElementById("jogo").classList.add("ativa")
  musica.play()
  iniciarJogo()
}


/* -------- CANVAS -------- */

const canvas = document.getElementById("canvas")
const ctx = canvas.getContext("2d")

let player
let fruit
let obstacles

let score = 0
let vidas = 3
let tempo = 40   // 40 segundos

let invencivel = false

let keys = {}

document.addEventListener("keydown", function(e){
  keys[e.code] = true
})

document.addEventListener("keyup", function(e){
  keys[e.code] = false
})


/* -------- INICIAR JOGO -------- */

function iniciarJogo(){

  player = {
    x:100,
    y:250,
    size:60,
    vy:0,
    gravidade:0.8,
    pulo:-15,
    noChao:true
  }

  fruit = {
    x:600,
    y:200 + Math.random()*40,
    size:15
  }

  // Obstáculos mais baixos e espaçados
  obstacles = [
    {x:900, y:280, size:30, cor:"green"},
    {x:1600, y:280, size:30, cor:"#4b2e05"}, // marrom escuro
    {x:2300, y:280, size:30, cor:"green"}
  ]

  loop()
  contador()
}


/* -------- MOVIMENTO -------- */

function mover(){

  if(keys["Space"] && player.noChao){
    player.vy = player.pulo
    player.noChao = false
  }

  player.vy += player.gravidade
  player.y += player.vy

  if(player.y >= 250){
    player.y = 250
    player.vy = 0
    player.noChao = true
  }
}


/* -------- COLISÃO -------- */

function colide(a,b){
  return (
    a.x < b.x + b.size &&
    a.x + a.size > b.x &&
    a.y < b.y + b.size &&
    a.y + a.size > b.y
  )
}


/* -------- ATUALIZA -------- */

function update(){

  mover()

  /* mover fundo */
  fundoX -= velocidadeFundo
  if(fundoX <= -canvas.width){
    fundoX = 0
  }

  /* mover fruta */
  fruit.x -= velocidadeFundo
  if(fruit.x < -20){
    fruit.x = canvas.width + Math.random()*200
    fruit.y = Math.random()*80 + 160
  }

  /* mover obstáculos */
  obstacles.forEach(o => {
    o.x -= velocidadeFundo
    if(o.x < -40){
      o.x = canvas.width + Math.random()*1000 + 500
    }
  })

  /* colisão fruta */
  if(colide(player,fruit)){
    score++
    somFruta.currentTime = 0
    somFruta.play()
    fruit.x = canvas.width + Math.random()*200
    fruit.y = Math.random()*80 + 160

    if(score >= 10){  // vitória com 10 frutas
      finalizar(true)
    }
  }

  /* colisão obstáculo */
  obstacles.forEach(o => {
    if(colide(player,o) && !invencivel){
      vidas--
      invencivel = true
      player.y = 250
      setTimeout(()=>{
        invencivel = false
      },1000)

      if(vidas <= 0){
        finalizar(false)
      }
    }
  })
}


/* -------- DESENHAR -------- */

function draw(){

  ctx.clearRect(0,0,canvas.width,canvas.height)

  /* FUNDO */
  ctx.drawImage(fundo, fundoX, 0, canvas.width, canvas.height)
  ctx.drawImage(fundo, fundoX + canvas.width, 0, canvas.width, canvas.height)

  /* PERSONAGEM */
  let sprite
  if(personagem == "morango") sprite = spriteMorango
  if(personagem == "laranja") sprite = spriteLaranja
  if(personagem == "ameixa") sprite = spriteAmeixa

  ctx.drawImage(sprite, player.x, player.y, 80, 80)

  /* FRUTA */
  ctx.fillStyle = "#ff9f00"   // laranja neon chamativa
  ctx.beginPath()
  ctx.arc(fruit.x, fruit.y, 10, 0, Math.PI*2)
  ctx.fill()

  /* OBSTÁCULOS */
  obstacles.forEach(o => {
    ctx.fillStyle = o.cor
    ctx.fillRect(o.x,o.y,o.size,o.size)
  })

  /* HUD */
  document.getElementById("hud").innerText =
    "Frutas: " + score +
    " | Vidas: " + vidas +
    " | Tempo: " + tempo
}


/* -------- LOOP -------- */

function loop(){
  update()
  draw()
  requestAnimationFrame(loop)
}


/* -------- CONTADOR -------- */

function contador(){
  let t = setInterval(()=>{
    tempo--
    if(tempo <= 0){
      clearInterval(t)
      if(score >= 10){
        finalizar(true)
      } else {
        finalizar(false)
      }
    }
  },1000)
}


/* -------- GAME OVER -------- */

function finalizar(vitoria){
  musica.pause()
  document.getElementById("jogo").classList.remove("ativa")
  document.getElementById("gameover").classList.add("ativa")

  if(vitoria){
    document.getElementById("resultado").innerText = "🎉 Você venceu!"
  } else {
    document.getElementById("resultado").innerText = "💀 Game Over"
  }

  document.getElementById("pontuacao").innerText =
    "Frutas coletadas: " + score
}


/* -------- REINICIAR -------- */

function reiniciar(){
  location.reload()
}
