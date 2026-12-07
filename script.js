/* =========================================
   NOVA LIBRARY
   Bibliothèque, administration, favoris
   et profils utilisateurs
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
const adminSection = document.getElementById("adminSection");
const profileSection = document.getElementById("profileSection");

const profileToggleButton = document.getElementById("profileToggleButton");
const favoritesToggleButton = document.getElementById("favoritesToggleButton");
const adminToggleButton = document.getElementById("adminToggleButton");
const logoutButton = document.getElementById("logoutButton");

const favoritesSection = document.getElementById("favoritesSection");
const favoritesList = document.getElementById("favoritesList");
const favoriteCount = document.getElementById("favoriteCount");

const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const forgotPasswordButton = document.getElementById("forgotPasswordButton");
const authMessage = document.getElementById("authMessage");

const searchInput = document.getElementById("searchInput");
const bookList = document.getElementById("bookList");
const bookCount = document.getElementById("bookCount");
const categoryButtons = document.querySelectorAll("#categories button");

const documentForm = document.getElementById("documentForm");
const documentTitle = document.getElementById("documentTitle");
const documentDescription = document.getElementById("documentDescription");
const addedByName = document.getElementById("addedByName");
const documentCategory = document.getElementById("documentCategory");
const documentFile = document.getElementById("documentFile");
const coverFile = document.getElementById("coverFile");
const saveDocumentButton = document.getElementById("saveDocumentButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formTitle = document.getElementById("formTitle");
const adminDocumentList = document.getElementById("adminDocumentList");
const adminMessage = document.getElementById("adminMessage");

// Profil

const profileMessage = document.getElementById("profileMessage");
const profileForm = document.getElementById("profileForm");
const profileFirstName = document.getElementById("profileFirstName");
const profileLastName = document.getElementById("profileLastName");
const profileEmail = document.getElementById("profileEmail");
const profileAvatarFile = document.getElementById("profileAvatarFile");
const profileAvatar = document.getElementById("profileAvatar");
const profileAvatarPlaceholder = document.getElementById("profileAvatarPlaceholder");
const saveProfileButton = document.getElementById("saveProfileButton");

const profileViewsCount = document.getElementById("profileViewsCount");
const profileFavoritesCount = document.getElementById("profileFavoritesCount");
const profileHistoryList = document.getElementById("profileHistoryList");

// 3. VARIABLES

let currentUser = null;
let isAdmin = false;
let selectedCategory = "Tout";
let documentsList = [];
let editingDocumentId = null;
let favoriteDocumentIds = new Set();
let currentProfile = null;

// 4. MESSAGES

function showMessage(message, isError = false) {
  authMessage.textContent = message;
  authMessage.style.color = isError ? "#c0392b" : "#18794e";
}

function showAdminMessage(message, isError = false) {
  adminMessage.textContent = message;
  adminMessage.style.color = isError ? "#c0392b" : "#18794e";
}

function showProfileMessage(message, isError = false) {
  profileMessage.textContent = message;
  profileMessage.style.color = isError ? "#c0392b" : "#18794e";
}

// 5. SECURISER LES TEXTES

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

// 6. INSCRIPTION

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

  showMessage("Connexion en cours...");

  const { error } = await client.auth.signInWithPassword({
    email: loginEmail.value.trim(),
    password: loginPassword.value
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
    showMessage("Saisissez d'abord votre adresse e-mail.", true);
    loginEmail.focus();
    return;
  }

  showMessage("Envoi du lien de réinitialisation...");

  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo:
      "https://owusustanislas26-rgb.github.io/Nova-Library/reset-password.html"
  });

  if (error) {
    showMessage(error.message, true);
    return;
  }

  showMessage("Consultez votre boîte e-mail pour réinitialiser votre mot de passe.");
});

// 9. DECONNEXION

logoutButton.addEventListener("click", async () => {
  const { error } = await client.auth.signOut();

  if (error) {
    alert("Erreur : " + error.message);
  }
});

// 10. VERIFIER LE ROLE ADMINISTRATEUR

async function checkAdminRole() {
  const { data, error } = await client.rpc("is_library_admin");

  if (error) {
    console.error("Erreur administrateur :", error);
    return false;
  }

  return data === true;
}

// 11. AFFICHER LES SECTIONS

function closeAllSections() {
  librarySection.hidden = true;
  favoritesSection.hidden = true;
  adminSection.hidden = true;
  profileSection.hidden = true;
}

async function updateInterface(user) {
  currentUser = user;

  if (!user) {
    authSection.hidden = false;
    closeAllSections();

    logoutButton.hidden = true;
    profileToggleButton.hidden = true;
    favoritesToggleButton.hidden = true;
    adminToggleButton.hidden = true;

    documentsList = [];
    favoriteDocumentIds.clear();
    currentProfile = null;
    isAdmin = false;

    return;
  }

  authSection.hidden = true;
  closeAllSections();

  librarySection.hidden = false;

  logoutButton.hidden = false;
  profileToggleButton.hidden = false;
  favoritesToggleButton.hidden = false;

  profileToggleButton.textContent = "Mon profil";
  favoritesToggleButton.textContent = "Mes favoris";

  isAdmin = await checkAdminRole();
  adminToggleButton.hidden = !isAdmin;

  await loadDocuments();
  await loadFavorites();
  await loadProfile();

  if (isAdmin) {
    await loadAdminDocuments();
  }
}

// 12. CHARGER LES DOCUMENTS

async function loadDocuments() {
  bookList.innerHTML = "<p>Chargement des documents...</p>";

  const { data, error } = await client
    .from("documents")
    .select(
      "id, title, description, category, file_path, cover_url, added_by_name, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    bookList.innerHTML = "<p>Impossible de charger les documents.</p>";
    console.error(error);
    return;
  }

  documentsList = data || [];

  displayDocuments();
  displayFavorites();
}

// 13. AFFICHER LA BIBLIOTHEQUE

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

  bookCount.textContent = filteredDocuments.length + " document(s)";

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
    const description = escapeHTML(item.description || "Document numérique");
    const category = escapeHTML(item.category || "Autres");
    const author = escapeHTML(item.added_by_name || "Non renseigné");

    const isFavorite = favoriteDocumentIds.has(item.id);

    const cover = item.cover_url
      ? `<img src="${escapeHTML(item.cover_url)}" alt="${title}" loading="lazy">`
      : `<div class="default-cover">📚<small>NOVA LIBRARY</small></div>`;

    return `
      <article class="book-card">
        <div class="book-cover">${cover}</div>

        <div class="book-info">
          <span class="book-category">${category}</span>
          <h3>${title}</h3>
          <p>${description}</p>
          <p><small>Ajouté par : ${author}</small></p>

          <button
            class="favorite-button"
            type="button"
            data-favorite-id="${escapeHTML(item.id)}"
          >
            ${isFavorite ? "♥ Retirer des favoris" : "♡ Ajouter aux favoris"}
          </button>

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

// 14. CHARGER LES FAVORIS

async function loadFavorites() {
  if (!currentUser) return;

  const { data, error } = await client
    .from("document_favorites")
    .select("document_id")
    .eq("user_id", currentUser.id);

  if (error) {
    console.error("Erreur de chargement des favoris :", error);
    favoriteDocumentIds.clear();
    displayFavorites();
    return;
  }

  favoriteDocumentIds = new Set(
    (data || []).map(item => item.document_id)
  );

  displayDocuments();
  displayFavorites();
}

// 15. AFFICHER LES FAVORIS

function displayFavorites() {
  if (!currentUser) return;

  const favoriteDocuments = documentsList.filter(item =>
    favoriteDocumentIds.has(item.id)
  );

  favoriteCount.textContent = favoriteDocuments.length;

  if (profileFavoritesCount) {
    profileFavoritesCount.textContent = favoriteDocumentIds.size;
  }

  if (favoriteDocuments.length === 0) {
    favoritesList.innerHTML = `
      <div class="empty-state">
        <h3>Aucun favori pour le moment</h3>
        <p>Ajoutez des livres ou des PDF à vos favoris pour les retrouver ici.</p>
      </div>
    `;
    return;
  }

  favoritesList.innerHTML = favoriteDocuments.map(item => {
    const title = escapeHTML(item.title);
    const description = escapeHTML(item.description || "Document numérique");
    const category = escapeHTML(item.category || "Autres");
    const author = escapeHTML(item.added_by_name || "Non renseigné");

    const cover = item.cover_url
      ? `<img src="${escapeHTML(item.cover_url)}" alt="${title}" loading="lazy">`
      : `<div class="default-cover">📚<small>NOVA LIBRARY</small></div>`;

    return `
      <article class="book-card">
        <div class="book-cover">${cover}</div>

        <div class="book-info">
          <span class="book-category">${category}</span>
          <h3>${title}</h3>
          <p>${description}</p>
          <p><small>Ajouté par : ${author}</small></p>

          <button
            class="favorite-button"
            type="button"
            data-favorite-id="${escapeHTML(item.id)}"
          >
            ♥ Retirer des favoris
          </button>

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

// 16. AJOUTER OU RETIRER UN FAVORI

async function toggleFavorite(documentId, button) {
  if (!currentUser) return;

  const wasFavorite = favoriteDocumentIds.has(documentId);

  button.disabled = true;

  try {
    if (wasFavorite) {
      const { error } = await client
        .from("document_favorites")
        .delete()
        .eq("user_id", currentUser.id)
        .eq("document_id", documentId);

      if (error) throw error;

      favoriteDocumentIds.delete(documentId);

    } else {
      const { error } = await client
        .from("document_favorites")
        .insert({
          user_id: currentUser.id,
          document_id: documentId
        });

      if (error) throw error;

      favoriteDocumentIds.add(documentId);
    }

    displayDocuments();
    displayFavorites();

  } catch (error) {
    console.error(error);
    alert("Impossible de modifier ce favori : " + error.message);

  } finally {
    button.disabled = false;
  }
}

function handleFavoriteClick(event) {
  const button = event.target.closest("[data-favorite-id]");

  if (!button) return;

  toggleFavorite(button.dataset.favoriteId, button);
}

bookList.addEventListener("click", handleFavoriteClick);
favoritesList.addEventListener("click", handleFavoriteClick);

// 17. NAVIGATION FAVORIS

favoritesToggleButton.addEventListener("click", () => {
  if (!currentUser) return;

  const opening = favoritesSection.hidden;

  closeAllSections();

  if (opening) {
    favoritesSection.hidden = false;
    favoritesToggleButton.textContent = "Retour à la bibliothèque";
    displayFavorites();
  } else {
    librarySection.hidden = false;
    favoritesToggleButton.textContent = "Mes favoris";
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
});

// 18. OUVRIR UN PDF ET ENREGISTRER LA CONSULTATION

bookList.addEventListener("click", openPDF);
favoritesList.addEventListener("click", openPDF);

async function openPDF(event) {
  const button = event.target.closest("[data-document-id]");

  if (!button || !currentUser) return;

  const selectedDocument = documentsList.find(
    item => item.id === button.dataset.documentId
  );

  if (!selectedDocument) return;

  const newTab = window.open("about:blank", "_blank");

  if (!newTab) {
    alert("Autorisez les fenêtres pop-up pour consulter les PDF.");
    return;
  }

  button.disabled = true;
  button.textContent = "Ouverture...";

  const { data, error } = await client.storage
    .from("library-pdfs")
    .createSignedUrl(selectedDocument.file_path, 300);

  button.disabled = false;
  button.textContent = "Consulter le PDF";

  if (error) {
    newTab.close();
    alert("Impossible d'ouvrir ce PDF : " + error.message);
    return;
  }

  newTab.location.href = data.signedUrl;

  // Enregistrer la consultation après création du lien sécurisé

  const { error: viewError } = await client
    .from("document_views")
    .insert({
      user_id: currentUser.id,
      document_id: selectedDocument.id
    });

  if (viewError) {
    console.error("Erreur d'enregistrement de la lecture :", viewError);
  } else if (!profileSection.hidden) {
    await loadProfileStatsAndHistory();
  }
}

// 19. RECHERCHE ET CATEGORIES

searchInput.addEventListener("input", displayDocuments);

categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;

    categoryButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    displayDocuments();
  });
});

// 20. NAVIGATION ADMINISTRATION

adminToggleButton.addEventListener("click", async () => {
  if (!isAdmin) return;

  const opening = adminSection.hidden;

  closeAllSections();

  if (opening) {
    adminSection.hidden = false;
    await loadAdminDocuments();
  } else {
    librarySection.hidden = false;
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
});

// 21. NOM DE FICHIER UNIQUE

function makeFilePath(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  return `${crypto.randomUUID()}.${extension}`;
}

// 22. TELECHARGER UN PDF

async function uploadPDF(file) {
  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new Error("Le fichier doit être un PDF.");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("Le PDF ne doit pas dépasser 50 Mo.");
  }

  const path = makeFilePath(file);

  const { error } = await client.storage
    .from("library-pdfs")
    .upload(path, file, {
      contentType: "application/pdf",
      upsert: false
    });

  if (error) throw error;

  return path;
}

// 23. TELECHARGER UNE COUVERTURE

async function uploadCover(file) {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("La couverture doit être une image JPG, PNG ou WEBP.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("La couverture ne doit pas dépasser 5 Mo.");
  }

  const path = makeFilePath(file);

  const { error } = await client.storage
    .from("library-covers")
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    });

  if (error) throw error;

  const { data } = client.storage
    .from("library-covers")
    .getPublicUrl(path);

  return data.publicUrl;
}

// 24. ENREGISTRER UN DOCUMENT

documentForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser || !isAdmin) {
    showAdminMessage("Accès administrateur refusé.", true);
    return;
  }

  const title = documentTitle.value.trim();
  const description = documentDescription.value.trim();
  const author = addedByName.value.trim();
  const category = documentCategory.value;

  const pdf = documentFile.files[0];
  const cover = coverFile.files[0];

  if (!title || !author) {
    showAdminMessage("Le titre et le nom de l'ajoutant sont obligatoires.", true);
    return;
  }

  if (!editingDocumentId && !pdf) {
    showAdminMessage("Sélectionnez un fichier PDF.", true);
    return;
  }

  saveDocumentButton.disabled = true;
  showAdminMessage("Publication en cours...");

  let uploadedPDFPath = null;
  let uploadedCoverPath = null;

  try {
    let existingDocument = null;

    if (editingDocumentId) {
      existingDocument = documentsList.find(
        item => item.id === editingDocumentId
      );

      if (!existingDocument) {
        throw new Error("Document introuvable.");
      }
    }

    let filePath = existingDocument?.file_path || null;
    let coverUrl = existingDocument?.cover_url || null;

    if (pdf) {
      filePath = await uploadPDF(pdf);
      uploadedPDFPath = filePath;
    }

    if (cover) {
      coverUrl = await uploadCover(cover);
      uploadedCoverPath = coverUrl.split("/library-covers/").pop();
    }

    const documentData = {
      title,
      description,
      category,
      file_path: filePath,
      cover_url: coverUrl,
      n displayFavorites() {
  if (!currentUser) return;

  const favoriteDocuments = documentsList.filter(item =>
    favoriteDocumentIds.has(item.id)
  );

  favoriteCount.textContent = favoriteDocuments.length;

  if (favoriteDocuments.length === 0) {
    favoritesList.innerHTML = `
      <div class="empty-state">
        <h3>Aucun favori pour le moment</h3>
        <p>Ajoutez des livres ou des PDF à vos favoris pour les retrouver ici.</p>
      </div>
    `;
    return;
  }

  favoritesList.innerHTML = favoriteDocuments.map(item => {
    const title = escapeHTML(item.title);
    const description = escapeHTML(item.description || "Document numérique");
    const category = escapeHTML(item.category || "Autres");
    const author = escapeHTML(item.added_by_name || "Non renseigné");

    const cover = item.cover_url
      ? `<img src="${escapeHTML(item.cover_url)}" alt="${title}" loading="lazy">`
      : `<div class="default-cover">📚<small>NOVA LIBRARY</small></div>`;

    return `
      <article class="book-card">
        <div class="book-cover">${cover}</div>

        <div class="book-info">
          <span class="book-category">${category}</span>

          <h3>${title}</h3>

          <p>${description}</p>

          <p><small>Ajouté par : ${author}</small></p>

          <button
            class="favorite-button"
            type="button"
            data-favorite-id="${escapeHTML(item.id)}"
          >
            ♥ Retirer des favoris
          </button>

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

// 16. AJOUTER OU RETIRER UN FAVORI

async function toggleFavorite(documentId, button) {
  if (!currentUser) return;

  const wasFavorite = favoriteDocumentIds.has(documentId);

  button.disabled = true;

  try {
    if (wasFavorite) {
      const { error } = await client
        .from("document_favorites")
        .delete()
        .eq("user_id", currentUser.id)
        .eq("document_id", documentId);

      if (error) throw error;

      favoriteDocumentIds.delete(documentId);

    } else {
      const { error } = await client
        .from("document_favorites")
        .insert({
          user_id: currentUser.id,
          document_id: documentId
        });

      if (error) throw error;

      favoriteDocumentIds.add(documentId);
    }

    displayDocuments();
    displayFavorites();

  } catch (error) {
    console.error("Erreur de gestion des favoris :", error);
    alert("Impossible de modifier ce favori : " + error.message);

  } finally {
    button.disabled = false;
  }
}

// 17. EVENEMENTS DES BOUTONS FAVORIS

function handleFavoriteClick(event) {
  const button = event.target.closest("[data-favorite-id]");

  if (!button) return;

  const documentId = button.dataset.favoriteId;

  toggleFavorite(documentId, button);
}

bookList.addEventListener("click", handleFavoriteClick);
favoritesList.addEventListener("click", handleFavoriteClick);

// 18. OUVRIR ET FERMER LA LISTE DES FAVORIS

favoritesToggleButton.addEventListener("click", () => {
  if (!currentUser) return;

  const opening = favoritesSection.hidden;

  favoritesSection.hidden = !opening;
  librarySection.hidden = opening;
  adminSection.hidden = true;

  favoritesToggleButton.textContent = opening
    ? "Retour à la bibliothèque"
    : "Mes favoris";

  if (opening) {
    displayFavorites();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

// 19. OUVRIR UN PDF SECURISE

bookList.addEventListener("click", openPDF);
favoritesList.addEventListener("click", openPDF);

async function openPDF(event) {
  const button = event.target.closest("[data-document-id]");

  if (!button || !currentUser) return;

  const selectedDocument = documentsList.find(
    item => item.id === button.dataset.documentId
  );

  if (!selectedDocument) return;

  const newTab = window.open("about:blank", "_blank");

  if (!newTab) {
    alert("Autorisez les fenêtres pop-up pour consulter les PDF.");
    return;
  }

  button.disabled = true;
  button.textContent = "Ouverture...";

  const { data, error } = await client.storage
    .from("library-pdfs")
    .createSignedUrl(selectedDocument.file_path, 300);

  button.disabled = false;
  button.textContent = "Consulter le PDF";

  if (error) {
    newTab.close();
    alert("Impossible d'ouvrir ce PDF : " + error.message);
    return;
  }

  newTab.location.href = data.signedUrl;
}

// 20. RECHERCHE ET CATEGORIES

searchInput.addEventListener("input", displayDocuments);

categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;

    categoryButtons.forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    displayDocuments();
  });
});

// 21. OUVRIR ET FERMER L'ADMINISTRATION

adminToggleButton.addEventListener("click", () => {
  if (!isAdmin) return;

  const opening = adminSection.hidden;

  adminSection.hidden = !opening;
  librarySection.hidden = opening;
  favoritesSection.hidden = true;

  favoritesToggleButton.textContent = "Mes favoris";

  if (opening) {
    loadAdminDocuments();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

// 22. GENERER UN NOM DE FICHIER UNIQUE

function makeFilePath(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  return `${crypto.randomUUID()}.${extension}`;
}

// 23. TELECHARGER UN PDF

async function uploadPDF(file) {
  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new Error("Le fichier doit être un PDF.");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("Le PDF ne doit pas dépasser 50 Mo.");
  }

  const path = makeFilePath(file);

  const { error } = await client.storage
    .from("library-pdfs")
    .upload(path, file, {
      contentType: "application/pdf",
      upsert: false
    });

  if (error) throw error;

  return path;
}

// 24. TELECHARGER UNE COUVERTURE

async function uploadCover(file) {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("La couverture doit être une image JPG, PNG ou WEBP.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("La couverture ne doit pas dépasser 5 Mo.");
  }

  const path = makeFilePath(file);

  const { error } = await client.storage
    .from("library-covers")
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    });

  if (error) throw error;

  const { data } = client.storage
    .from("library-covers")
    .getPublicUrl(path);

  return data.publicUrl;
}

// 25. ENREGISTRER UN DOCUMENT

documentForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser || !isAdmin) {
    showAdminMessage("Accès administrateur refusé.", true);
    return;
  }

  const title = documentTitle.value.trim();
  const description = documentDescription.value.trim();
  const author = addedByName.value.trim();
  const category = documentCategory.value;

  const pdf = documentFile.files[0];
  const cover = coverFile.files[0];

  if (!title || !author) {
    showAdminMessage(
      "Le titre et le nom de l'ajoutant sont obligatoires.",
      true
    );
    return;
  }

  if (!editingDocumentId && !pdf) {
    showAdminMessage("Sélectionnez un fichier PDF.", true);
    return;
  }

  saveDocumentButton.disabled = true;
  saveDocumentButton.textContent = "Enregistrement...";
  showAdminMessage("Publication en cours...");

  let uploadedPDFPath = null;
  let uploadedCoverPath = null;

  try {
    let existingDocument = null;

    if (editingDocumentId) {
      existingDocument = documentsList.find(
        item => item.id === editingDocumentId
      );

      if (!existingDocument) {
        throw new Error("Document introuvable.");
      }
    }

    let filePath = existingDocument?.file_path || null;
    let coverUrl = existingDocument?.cover_url || null;

    if (pdf) {
      filePath = await uploadPDF(pdf);
      uploadedPDFPath = filePath;
    }

    if (cover) {
      coverUrl = await uploadCover(cover);

      const urlParts = coverUrl.split("/library-covers/");
      uploadedCoverPath = urlParts[urlParts.length - 1];
    }

    const documentData = {
      title,
      description,
      category,
      file_path: filePath,
      cover_url: coverUrl,
      added_by_name: author
    };

    let result;

    if (editingDocumentId) {
      result = await client
        .from("documents")
        .update(documentData)
        .eq("id", editingDocumentId);
    } else {
      result = await client
        .from("documents")
        .insert({
          ...documentData,
          created_by: currentUser.id
        });
    }

    if (result.error) throw result.error;

    // Supprimer les anciens fichiers remplacés

    if (editingDocumentId && existingDocument) {
      if (pdf && existingDocument.file_path) {
        await client.storage
          .from("library-pdfs")
          .remove([existingDocument.file_path]);
      }

      if (cover && existingDocument.cover_url) {
        const oldUrlParts = existingDocument.cover_url.split("/library-covers/");
        const oldCoverPath = oldUrlParts[oldUrlParts.length - 1];

        if (oldCoverPath) {
          await client.storage
            .from("library-covers")
            .remove([oldCoverPath]);
        }
      }
    }

    showAdminMessage(
      editingDocumentId
        ? "Document modifié avec succès !"
        : "Document publié avec succès !"
    );

    resetDocumentForm();

    await loadDocuments();
    await loadAdminDocuments();

  } catch (error) {
    console.error(error);

    if (uploadedPDFPath) {
      await client.storage
        .from("library-pdfs")
        .remove([uploadedPDFPath]);
    }

    if (uploadedCoverPath) {
     }
});

// 17. GENERER UN NOM DE FICHIER UNIQUE

function makeFilePath(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  return `${crypto.randomUUID()}.${extension}`;
}

// 18. TELECHARGER UN PDF

async function uploadPDF(file) {
  if (file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")) {
    throw new Error("Le fichier doit être un PDF.");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("Le PDF ne doit pas dépasser 50 Mo.");
  }

  const path = makeFilePath(file);

  const { error } = await client.storage
    .from("library-pdfs")
    .upload(path, file, {
      contentType: "application/pdf",
      upsert: false
    });

  if (error) throw error;

  return path;
}

// 19. TELECHARGER UNE COUVERTURE

async function uploadCover(file) {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("La couverture doit être une image JPG, PNG ou WEBP.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("La couverture ne doit pas dépasser 5 Mo.");
  }

  const path = makeFilePath(file);

  const { error } = await client.storage
    .from("library-covers")
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    });

  if (error) throw error;

  const { data } = client.storage
    .from("library-covers")
    .getPublicUrl(path);

  return data.publicUrl;
}

// 20. ENREGISTRER UN DOCUMENT

documentForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (!currentUser || !isAdmin) {
    showAdminMessage("Accès administrateur refusé.", true);
    return;
  }

  const title = documentTitle.value.trim();
  const description = documentDescription.value.trim();
  const author = addedByName.value.trim();
  const category = documentCategory.value;

  const pdf = documentFile.files[0];
  const cover = coverFile.files[0];

  if (!title || !author) {
    showAdminMessage("Le titre et le nom de l'ajoutant sont obligatoires.", true);
    return;
  }

  if (!editingDocumentId && !pdf) {
    showAdminMessage("Sélectionnez un fichier PDF.", true);
    return;
  }

  saveDocumentButton.disabled = true;
  saveDocumentButton.textContent = "Enregistrement...";
  showAdminMessage("Publication en cours...");

  let uploadedPDFPath = null;
  let uploadedCoverPath = null;

  try {
    let existingDocument = null;

    if (editingDocumentId) {
      existingDocument = documentsList.find(
        item => item.id === editingDocumentId
      );

      if (!existingDocument) {
        throw new Error("Document introuvable.");
      }
    }

    let filePath = existingDocument?.file_path || null;
    let coverUrl = existingDocument?.cover_url || null;

    if (pdf) {
      filePath = await uploadPDF(pdf);
      uploadedPDFPath = filePath;
    }

    if (cover) {
      coverUrl = await uploadCover(cover);
      const urlParts = coverUrl.split("/library-covers/");
      uploadedCoverPath = urlParts[urlParts.length - 1];
    }

    const documentData = {
      title,
      description,
      category,
      file_path: filePath,
      cover_url: coverUrl,
      added_by_name: author
    };

    let result;

    if (editingDocumentId) {
      result = await client
        .from("documents")
        .update(documentData)
        .eq("id", editingDocumentId);
    } else {
      result = await client
        .from("documents")
        .insert({
          ...documentData,
          created_by: currentUser.id
        });
    }

    if (result.error) throw result.error;

    // Supprimer les anciens fichiers remplacés
    if (editingDocumentId && existingDocument) {
      if (pdf && existingDocument.file_path) {
        await client.storage
          .from("library-pdfs")
          .remove([existingDocument.file_path]);
      }

      if (cover && existingDocument.cover_url) {
        const oldUrlParts = existingDocument.cover_url.split("/library-covers/");
        const oldCoverPath = oldUrlParts[oldUrlParts.length - 1];

        if (oldCoverPath) {
          await client.storage
            .from("library-covers")
            .remove([oldCoverPath]);
        }
      }
    }

    showAdminMessage(
      editingDocumentId
        ? "Document modifié avec succès !"
        : "Document publié avec succès !"
    );

    resetDocumentForm();

    await loadDocuments();
    await loadAdminDocuments();

  } catch (error) {
    console.error(error);

    // Nettoyer les nouveaux fichiers en cas d'erreur
    if (uploadedPDFPath) {
      await client.storage.from("library-pdfs").remove([uploadedPDFPath]);
    }

    if (uploadedCoverPath) {
      await client.storage.from("library-covers").remove([uploadedCoverPath]);
    }

    showAdminMessage("Erreur : " + error.message, true);

  } finally {
    saveDocumentButton.disabled = false;
    saveDocumentButton.textContent = editingDocumentId
      ? "Enregistrer les modifications"
      : "Publier le document";
  }
});

// 21. REINITIALISER LE FORMULAIRE

function resetDocumentForm() {
  editingDocumentId = null;
  documentForm.reset();

  formTitle.textContent = "Ajouter un document";
  saveDocumentButton.textContent = "Publier le document";
  cancelEditButton.hidden = true;
}

// 22. ANNULER UNE MODIFICATION

cancelEditButton.addEventListener("click", () => {
  resetDocumentForm();
  showAdminMessage("Modification annulée.");
});

// 23. CHARGER LES DOCUMENTS DANS L'ADMINISTRATION

async function loadAdminDocuments() {
  if (!isAdmin) return;

  adminDocumentList.innerHTML = "<p>Chargement des documents...</p>";

  const { data, error } = await client
    .from("documents")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    adminDocumentList.innerHTML = "<p>Impossible de charger les documents.</p>";
    console.error(error);
    return;
  }

  if (!data || data.length === 0) {
    adminDocumentList.innerHTML = "<p>Aucun document publié pour le moment.</p>";
    return;
  }

  adminDocumentList.innerHTML = data.map(item => `
    <article class="book-card admin-document">
      <div class="book-info">
        <span class="book-category">${escapeHTML(item.category || "Autres")}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.description || "")}</p>
        <p><small>Ajouté par : ${escapeHTML(item.added_by_name || "Non renseigné")}</small></p>

        <button type="button" data-edit-id="${escapeHTML(item.id)}">
          Modifier
        </button>

        <button type="button" data-delete-id="${escapeHTML(item.id)}">
          Supprimer
        </button>
      </div>
    </article>
  `).join("");
}

// 24. MODIFIER UN DOCUMENT

adminDocumentList.addEventListener("click", event => {
  const editButton = event.target.closest("[data-edit-id]");

  if (!editButton || !isAdmin) return;

  const item = documentsList.find(
    document => document.id === editButton.dataset.editId
  );

  if (!item) {
    showAdminMessage("Document introuvable. Rechargez la liste.", true);
    return;
  }

  editingDocumentId = item.id;

  documentTitle.value = item.title || "";
  documentDescription.value = item.description || "";
  addedByName.value = item.added_by_name || "";
  documentCategory.value = item.category || "Autres";

  documentFile.value = "";
  coverFile.value = "";

  formTitle.textContent = "Modifier le document";
  saveDocumentButton.textContent = "Enregistrer les modifications";
  cancelEditButton.hidden = false;

  adminSection.scrollIntoView({ behavior: "smooth" });
});

// 25. SUPPRIMER UN DOCUMENT

adminDocumentList.addEventListener("click", async event => {
  const deleteButton = event.target.closest("[data-delete-id]");

  if (!deleteButton || !isAdmin || !currentUser) return;

  const id = deleteButton.dataset.deleteId;

  const item = documentsList.find(document => document.id === id);

  if (!item) {
    showAdminMessage("Document introuvable. Rechargez la liste.", true);
    return;
  }

  const confirmation = confirm(
    `Voulez-vous vraiment supprimer "${item.title}" ? Cette action est définitive.`
  );

  if (!confirmation) return;

  deleteButton.disabled = true;
  deleteButton.textContent = "Suppression...";

  try {
    const { error } = await client
      .from("documents")
      .delete()
      .eq("id", id);

    if (error) throw error;

    if (item.file_path) {
      const { error: fileError } = await client.storage
        .from("library-pdfs")
        .remove([item.file_path]);

      if (fileError) {
        console.error("Erreur suppression PDF :", fileError);
      }
    }

    if (item.cover_url) {
      const parts = item.cover_url.split("/library-covers/");
      const coverPath = parts[parts.length - 1];

      if (coverPath) {
        const { error: coverError } = await client.storage
          .from("library-covers")
          .remove([coverPath]);

        if (coverError) {
          console.error("Erreur suppression couverture :", coverError);
        }
      }
    }

    showAdminMessage("Document supprimé avec succès !");

    await loadDocuments();
    await loadAdminDocuments();

  } catch (error) {
    showAdminMessage("Erreur : " + error.message, true);
    deleteButton.disabled = false;
    deleteButton.textContent = "Supprimer";
  }
});

// 26. SURVEILLER LA SESSION

client.auth.onAuthStateChange((event, session) => {
  setTimeout(() => {
    updateInterface(session?.user || null);
  }, 0);
});

// 27. INITIALISER L'APPLICATION

async function initializeApp() {
  const { data, error } = await client.auth.getSession();

  if (error) {
    showMessage("Impossible de vérifier la connexion.", true);
    return;
  }

  await updateInterface(data.session?.user || null);
}

initializeApp();
