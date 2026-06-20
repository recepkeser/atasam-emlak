// firebase-init.example.js
// Kendi Firebase projenizi oluşturun ve buradaki değerleri kendi bilgilerinizle değiştirin
// Daha sonra bu dosyanın adını 'firebase-init.js' olarak güncelleyin.

const firebaseConfig = {
    apiKey: "SİZİN_API_KEY_BURAYA",
    authDomain: "projeniz.firebaseapp.com",
    projectId: "proje-id-buraya",
    storageBucket: "projeniz.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const storage = firebase.storage();
const auth = firebase.auth();
