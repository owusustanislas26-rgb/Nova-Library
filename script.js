/* =========================================
   NOVA LIBRARY
   Authentification et bibliothèque
========================================= */

// 1. CONFIGURATION SUPABASE

const SUPABASE_URL = "https://ucsyyonavblmxcomckub.supabase.co";

const SUPABASE_KEY = "sb_publishable_5zbSBIio6WgtRLRsJTodEA_jfLiwARw";

const client = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// 2. ELEMENTS HTML

const authSection = document.getElementById("authSection");
const librarySection = document.getElementById("librarySection");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");

const authMessage = document.getElementById("authMessage");
const logoutButton = document.getElementById("logoutButton");
const forgotPasswordButton = document.getElementById("forgotPasswordButton");

const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const bookCount = document.getElementById("bookCount");

const categoryButtons = document.querySelectorAll(
  "#categories button"
);

// 3. VARIABLES

let currentUser = null;
let selectedCategory = "Tout";
let documentsList = [];

// 4. AFFICHER UN MESSAGE

function showMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.style.color = isError ? "#c0392b" : "#18794e";
  authMessage.style.margin = "12px 0";
}

// 5. SECURISER LE TEXTE HTML

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, character => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[character];
  });
}

// 6. CREATION DE COMPTE

signupForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = signupEmail.value.trim();
  const password = signupPassword.value;

  showMessage("Création de votre compte...");

  const { data, error } = await client.auth.signUp({
    email,
    password
  });

  if (error) {
    showMessage(error.message, true);
    return;
  }

  signupForm.reset();

  if (data.session) {
    showMessage("Compte créé avec succès !");
  } else {
    showMessage(
      "Compte créé ! Vérifiez votre boîte e-mail pour confirmer votre inscription."
    );
  }
});

// 7. CONNEXION

loginForm.addEventListener("submit", async event => {
  event.preventDefault();

  const email = loginEmail.value.trim();
  const password = loginPassword.value;

  showMessage("Connexion en cours...");

  const { error } = await client.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    showMessage("Connexion impossible : " + error.message, true);
    return;
  }

  loginForm.reset();
  showMessage("Connexion réussie !");
});

// 8. MOT DE PASSE OUBLIE

forgotPasswordButton.addEventListener("click", async () => {

  const email = loginEmail.value.trim();

  if (!email) {
    showMessage(
      "Veuillez d'abord saisir votre adresse e-mail dans le champ de connexion.",
      true
    );

    loginEmail.focus();
    return;
  }

  showMessage("Envoi du lien de réinitialisation...");

  const { error } = await client.auth.resetPasswordForEmail(
    email,
    {
      redirectTo:
        "https://owusustanislas26-rgb.github.io/Nova-Library/reset-password.html"
    }
  );

  if (error) {
    showMessage(
      "Erreur lors de l'envoi : " + error.message,
      true
    );

    return;
  }

  showMessage(
    "Un lien de réinitialisation a été envoyé. Consultez votre boîte e-mail."
  );
});

// 9. DECONNEXION

logoutButton.addEventListener("click", async () => {
  const { error } = await client.auth.signOut();

  if (error) {
    alert("Erreur : " + error.message);
  }
});

// 10. GERER L'AFFICHAGE SELON LA CONNEXION

async function updateInterface(user) {
  currentUser = user;

  if (!user) {
    authSection.hidden = false;
    librarySection.hidden = true;
    logoutButton.hidden = true;
    documentsList = [];
    return;
  }

  authSection.hidden = true;
  librarySection.hidden = false;
  logoutButton.hidden = false;

  await loadDocuments();
}

// 11. CHARGER LES DOCUMENTS

async function loadDocuments() {
  bookList.innerHTML = "<p>Chargement des documents...</p>";

  const { data, error } = await client
    .from("documents")
    .select(
      "id, title, description, category, file_path, cover_url, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    bookList.innerHTML =
      "<p>Impossible de charger les documents. Réessayez plus tard.</p>";

    console.error("Erreur documents :", error);
    return;
  }

  documentsList = data || [];

  displayDocuments();
}

// 12. AFFICHER LES DOCUMENTS

function displayDocuments() {
  if (!currentUser) return;

  const search = searchInput.value.trim().toLowerCase();

  const filteredDocuments = documentsList.filter(item => {
    const title = (item.title || "").toLowerCase();
    const description = (item.description || "").toLowerCase();
    const category = item.category || "Autres";

    const matchesSearch =
      title.includes(search) ||
      description.includes(search) ||
      category.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "Tout" ||
      category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  bookCount.textContent =
    filteredDocuments.length + " document(s)";

  if (filteredDocuments.length === 0) {
    bookList.innerHTML = `
      <div class="empty-state">
        <h3>Aucun document disponible</h3>
        <p>Les nouveaux livres et PDF apparaîtront ici.</p>
      </div>
    `;

    return;
  }

  bookList.innerHTML = filteredDocuments.map(item => {
    const title = escapeHTML(item.title);
    const description = escapeHTML(
      item.description || "Document numérique"
    );
    const category = escapeHTML(item.category || "Autres");

    const cover = item.cover_url
      ? `<img src="${escapeHTML(item.cover_url)}" alt="${title}" loading="lazy">`
      : `<div class="default-cover">📚<small>NOVA LIBRARY</small></div>`;

    return `
      <article class="book-card">
        <div class="book-cover">
          ${cover}
        </div>

        <div class="book-info">
          <span class="book-category">${category}</span>
          <h3>${title}</h3>
          <p>${description}</p>

          <button
            class="read-button"
            type="button"
            data-document-id="${escapeHTML(item.id)}"
          >
            Consulter le PDF
          </button>
        </div>
      </article>
    `;
  }).join("");
}

// 13. OUVRIR UN PDF AVEC UN LIEN TEMPORAIRE

bookList.addEventListener("click", async event => {
  const button = event.target.closest("[data-document-id]");

  if (!button || !currentUser) return;

  const documentId = button.dataset.documentId;

  const selectedDocument = documentsList.find(
    item => item.id === documentId
  );

  if (!selectedDocument) return;

  button.disabled = true;
  button.textContent = "Ouverture...";

  const { data, error } = await client.storage
    .from("library-pdfs")
    .createSignedUrl(selectedDocument.file_path, 60);

  button.disabled = false;
  button.textContent = "Consulter le PDF";

  if (error) {
    alert("Impossible d'ouvrir ce PDF : " + error.message);
    return;
  }

  window.open(data.signedUrl, "_blank", "noopener,noreferrer");
});

// 14. RECHERCHE

searchInput.addEventListener("input", displayDocuments);

// 15. FILTRAGE PAR CATEGORIE

categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;

    categoryButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    displayDocuments();
  });
});

// 16. SURVEILLER LA SESSION

client.auth.onAuthStateChange((event, session) => {
  setTimeout(() => {
    updateInterface(session?.user || null);
  }, 0);
});

// 17. VERIFIER LA SESSION AU DEMARRAGE

async function initializeApp() {
  const { data, error } = await client.auth.getSession();

  if (error) {
    showMessage("Impossible de vérifier la connexion.", true);
    return;
  }

  await updateInterface(data.session?.user || null);
}

initializeApp();
