const books = [
  {
    id: 1,
    title: "Les bases de l'informatique",
    author: "Collection Nova",
    category: "Informatique",
    icon: "💻",
    color: "#243B63"
  },
  {
    id: 2,
    title: "Réussir ses études",
    author: "Collection Éducation",
    category: "Éducation",
    icon: "🎓",
    color: "#65518C"
  },
  {
    id: 3,
    title: "Le monde des sciences",
    author: "Collection Sciences",
    category: "Sciences",
    icon: "🔬",
    color: "#286B63"
  },
  {
    id: 4,
    title: "Histoires et civilisations",
    author: "Collection Histoire",
    category: "Histoire",
    icon: "📚",
    color: "#875A38"
  }
];

let selectedCategory = "Tout";

const bookList = document.getElementById("bookList");
const searchInput = document.getElementById("searchInput");
const bookCount = document.getElementById("bookCount");
const categoryButtons = document.querySelectorAll(
  "#categories button"
);

function displayBooks() {
  const search = searchInput.value.toLowerCase();

  const filteredBooks = books.filter(book => {
    const matchesSearch =
      book.title.toLowerCase().includes(search) ||
      book.author.toLowerCase().includes(search);

    const matchesCategory =
      selectedCategory === "Tout" ||
      book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  bookCount.textContent =
    filteredBooks.length + " document(s)";

  if (filteredBooks.length === 0) {
    bookList.innerHTML = `
      <div class="empty-state">
        <h3>Aucun document trouvé</h3>
        <p>Essaie une autre recherche ou catégorie.</p>
      </div>
    `;
    return;
  }

  bookList.innerHTML = filteredBooks.map(book => `
    <article class="book-card">
      <div class="book-cover" style="background:${book.color}">
        <span>${book.icon}</span>
        <small>NOVA LIBRARY</small>
      </div>

      <div class="book-info">
        <span class="book-category">${book.category}</span>
        <h3>${book.title}</h3>
        <p>${book.author}</p>

        <button
          class="read-button"
          onclick="consultBook(${book.id})"
        >
          Consulter
        </button>
      </div>
    </article>
  `).join("");
}

function consultBook(id) {
  const book = books.find(item => item.id === id);

  if (!book) return;

  alert(
    "Le document « " + book.title +
    " » sera bientôt disponible.\n\n" +
    "Nous allons connecter les vrais fichiers PDF."
  );
}

searchInput.addEventListener("input", displayBooks);

categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;

    categoryButtons.forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    displayBooks();
  });
});

displayBooks();
