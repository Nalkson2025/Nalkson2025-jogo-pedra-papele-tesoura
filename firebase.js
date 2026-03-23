import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js"
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js"

const firebaseConfig = {
    apiKey: "AIzaSyDGQQBumYqeG_SxT1sziIgiJMSxBFWtoEE",
    authDomain: "pedra-papel-online.firebaseapp.com",
    projectId: "pedra-papel-online",
    storageBucket: "pedra-papel-online.firebasestorage.app",
    messagingSenderId: "184656073123",
    appId: "1:184656073123:web:1153b87c8ff114046e8a16"
}

const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

export { db }