import { db } from "./firebase.js"
import { doc, setDoc, onSnapshot, updateDoc, getDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js"

const botoes = document.querySelectorAll("button[data-escolha]")
const resultadoElemento = document.getElementById("resultado")
const info = document.getElementById("info")

// Placar do HTML
const p1Elemento = document.getElementById("p1")
const p2Elemento = document.getElementById("p2")
const nome1Elemento = document.getElementById("nome1")
const nome2Elemento = document.getElementById("nome2")

let pontos1 = 0
let pontos2 = 0

let salaRef = null
let jogador = null
let escutando = false
let nomeJogador = ""

// 🔥 CRIAR SALA
window.criarSala = async function() {
    nomeJogador = prompt("Digite seu nome (Jogador 1):") || "Jogador 1"
    jogador = "1"

    const salaId = Math.random().toString(36).substring(2, 7)
    salaRef = doc(db, "salas", salaId)

    await setDoc(salaRef, { nome1: nomeJogador, jogador1: null, jogador2: null }, { merge: true })

    info.textContent = `Sala criada: ${salaId} (Você é ${nomeJogador})`
    iniciarEscuta()
}

// 🔥 ENTRAR EM SALA
window.entrarSala = async function() {
    const salaId = prompt("Digite o código da sala:")
    nomeJogador = prompt("Digite seu nome (Jogador 2):") || "Jogador 2"
    jogador = "2"
    salaRef = doc(db, "salas", salaId)

    await setDoc(salaRef, { nome2: nomeJogador, jogador2: null }, { merge: true })

    info.textContent = `Entrou na sala: ${salaId} (Você é ${nomeJogador})`
    iniciarEscuta()
}

// 🎮 CLIQUE NOS BOTÕES
botoes.forEach(botao => {
    botao.addEventListener("click", async() => {
        if (!salaRef) {
            alert("Crie ou entre em uma sala primeiro!")
            return
        }

        // 🚨 verifica se o outro jogador já entrou pelo snapshot
        const docSnap = await getDoc(salaRef)
        const dados = docSnap.data() || {}
        if ((jogador === "1" && !dados.nome2) || (jogador === "2" && !dados.nome1)) {
            alert("Aguardando o outro jogador entrar...")
            return
        }

        const escolha = botao.dataset.escolha
        if (jogador === "1") {
            await setDoc(salaRef, { jogador1: escolha }, { merge: true })
        } else {
            await setDoc(salaRef, { jogador2: escolha }, { merge: true })
        }
    })
})

// 🔥 ESCUTA ÚNICA
function iniciarEscuta() {
    if (escutando) return
    escutando = true

    onSnapshot(salaRef, async(docSnap) => {
        const dados = docSnap.data()
        if (!dados) return

        // atualiza nomes
        if (dados.nome1) nome1Elemento.textContent = dados.nome1
        if (dados.nome2) nome2Elemento.textContent = dados.nome2

        // espera pelo outro jogador
        if ((jogador === "1" && !dados.nome2) || (jogador === "2" && !dados.nome1)) {
            resultadoElemento.textContent = "Aguardando o outro jogador entrar..."
            return
        }

        if (dados.jogador1 && dados.jogador2) {
            let resultado = ""

            if (dados.jogador1 === dados.jogador2) {
                resultado = "Empate!"
            } else if (
                (dados.jogador1 === "pedra" && dados.jogador2 === "tesoura") ||
                (dados.jogador1 === "papel" && dados.jogador2 === "pedra") ||
                (dados.jogador1 === "tesoura" && dados.jogador2 === "papel")
            ) {
                resultado = `${dados.nome1} venceu!`
                pontos1++
            } else {
                resultado = `${dados.nome2} venceu!`
                pontos2++
            }

            resultadoElemento.textContent =
                `${dados.nome1}: ${dados.jogador1} | ${dados.nome2}: ${dados.jogador2} → ${resultado}`

            // atualiza placar
            p1Elemento.textContent = pontos1
            p2Elemento.textContent = pontos2

            // nova rodada
            setTimeout(async() => {
                    await updateDoc(salaRef, {
                        jogador1: null,
                        jogador2: null
                    })
                    resultadoElemento.textContent = "Nova rodada..."
                }, 5000) // agora mostra por 5 segundos
        }
    })
}