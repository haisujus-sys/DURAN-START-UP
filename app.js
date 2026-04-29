import app from './firebase.js';

// FIREBASE IMPORTS
import { 
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    updateProfile,
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";

import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

import { 
    getStorage, 
    ref, 
    uploadBytes, 
    getDownloadURL 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

// INIT
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

//////////////////////////
// AUTH UI SWITCH + WELCOME
//////////////////////////
onAuthStateChanged(auth, (user) => {
    const welcome = document.getElementById("welcome");
    const authSection = document.getElementById("authSection");
    const dashboard = document.getElementById("dashboard");

    if (user) {
        welcome.innerText = "Welcome, " + (user.displayName || "User");

        authSection.style.display = "none";
        dashboard.style.display = "block";
    } else {
        welcome.innerText = "";

        authSection.style.display = "block";
        dashboard.style.display = "none";
    }
});

//////////////////////////
// REGISTER
//////////////////////////
window.register = function () {
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            return updateProfile(userCredential.user, {
                displayName: name
            });
        })
        .then(() => alert("Registered!"))
        .catch(err => alert(err.message));
};

//////////////////////////
// LOGIN
//////////////////////////
window.login = function () {
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    signInWithEmailAndPassword(auth, email, password)
        .then(() => alert("Logged in!"))
        .catch(err => alert(err.message));
};

//////////////////////////
// LOGOUT
//////////////////////////
window.logout = function () {
    auth.signOut()
        .then(() => alert("Logged out!"))
        .catch(err => alert(err.message));
};

//////////////////////////
// ADD PRODUCT (WITH IMAGE)
//////////////////////////
window.addProduct = async function () {
    const name = document.getElementById("productName").value;
    const price = document.getElementById("price").value;
    const imageFile = document.getElementById("productImage").files[0];

    const imageRef = ref(storage, "products/" + imageFile.name);
    await uploadBytes(imageRef, imageFile);
    const imageURL = await getDownloadURL(imageRef);

    await addDoc(collection(db, "products"), {
        name,
        price,
        image: imageURL
    });

    loadProducts();
};

//////////////////////////
// LOAD PRODUCTS
//////////////////////////
async function loadProducts() {
    const querySnapshot = await getDocs(collection(db, "products"));

    const list = document.getElementById("productList");
    list.innerHTML = "";

    querySnapshot.forEach(doc => {
        const item = doc.data();

        list.innerHTML += `
            <li>
                <img src="${item.image}" width="80">
                ${item.name} - ₱${item.price}
            </li>
        `;
    });
}

loadProducts();

//////////////////////////
// CHATBOT (SMART RULE VERSION)
//////////////////////////
window.chat = function () {
    const input = document.getElementById("chatInput").value.toLowerCase();
    const output = document.getElementById("chatOutput");

    output.innerText = "Thinking...";

    setTimeout(() => {
        if (input.includes("rice")) {
            output.innerText = "Rice grows best in flooded fields with warm climate.";
        } 
        else if (input.includes("corn")) {
            output.innerText = "Corn grows well in dry season with good sunlight.";
        } 
        else if (input.includes("price")) {
            output.innerText = "Check marketplace above for updated prices.";
        } 
        else {
            output.innerText = "I’m still learning. Try asking about crops or prices.";
        }
    }, 800);
};