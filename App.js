import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar
} from 'react-native';

const categories = [
  'Tout',
  'Romans',
  'Éducation',
  'Informatique',
  'Sciences',
  'Histoire'
];

const books = [
  {
    id: '1',
    title: 'Les bases de l’informatique',
    author: 'Collection Nova',
    category: 'Informatique',
    color: '#243B63',
    icon: '💻'
  },
  {
    id: '2',
    title: 'Réussir ses études',
    author: 'Collection Éducation',
    category: 'Éducation',
    color: '#65518C',
    icon: '🎓'
  },
  {
    id: '3',
    title: 'Le monde des sciences',
    author: 'Collection Sciences',
    category: 'Sciences',
    color: '#286B63',
    icon: '🔬'
  },
  {
    id: '4',
    title: 'Histoires et civilisations',
    author: 'Collection Histoire',
    category: 'Histoire',
    color: '#875A38',
    icon: '📚'
  }
];

export default function App() {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tout');

  const filteredBooks = books.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === 'Tout' ||
      book.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar backgroundColor="#101A2C" barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>NOVA LIBRARY</Text>
            <Text style={styles.subtitle}>Votre bibliothèque numérique</Text>
          </View>

          <View style={styles.profile}>
            <Text style={styles.profileText}>N</Text>
          </View>
        </View>

        <View style={styles.welcome}>
          <Text style={styles.welcomeSmall}>BIENVENUE DANS</Text>
          <Text style={styles.welcomeTitle}>Votre espace de lecture.</Text>
          <Text style={styles.welcomeDescription}>
            Découvrez, consultez et téléchargez vos livres et documents préférés.
          </Text>
        </View>

        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>⌕</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un livre..."
            placeholderTextColor="#8B95A5"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Explorer les catégories</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.category,
                  selectedCategory === category && styles.categoryActive
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category && styles.categoryTextActive
                  ]}
                >
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Bibliothèque</Text>
            <Text style={styles.bookCount}>
              {filteredBooks.length} document(s)
            </Text>
          </View>

          {filteredBooks.length > 0 ? (
            filteredBooks.map((book) => (
              <TouchableOpacity key={book.id} style={styles.bookCard}>
                <View
                  style={[
                    styles.bookCover,
                    { backgroundColor: book.color }
                  ]}
                >
                  <Text style={styles.bookIcon}>{book.icon}</Text>
                  <Text style={styles.coverBrand}>NOVA LIBRARY</Text>
                </View>

                <View style={styles.bookInfo}>
                  <Text style={styles.bookCategory}>{book.category}</Text>
                  <Text style={styles.bookTitle}>{book.title}</Text>
                  <Text style={styles.bookAuthor}>{book.author}</Text>

                  <View style={styles.readButton}>
                    <Text style={styles.readButtonText}>Consulter</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔎</Text>
              <Text style={styles.emptyTitle}>Aucun document trouvé</Text>
              <Text style={styles.emptyText}>
                Essaie une autre recherche ou catégorie.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerTitle}>NOVA LIBRARY</Text>
          <Text style={styles.footerText}>
            Le savoir à portée de main.
          </Text>
          <Text style={styles.footerCopyright}>
            © 2026 Nova Library
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6FA'
  },
  header: {
    backgroundColor: '#101A2C',
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 25,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  logo: {
    color: '#E5B95C',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2
  },
  subtitle: {
    color: '#C1C9D5',
    fontSize: 12,
    marginTop: 5
  },
  profile: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#E5B95C',
    justifyContent: 'center',
    alignItems: 'center'
  },
  profileText: {
    color: '#101A2C',
    fontSize: 20,
    fontWeight: 'bold'
  },
  welcome: {
    backgroundColor: '#101A2C',
    paddingHorizontal: 22,
    paddingBottom: 35
  },
  welcomeSmall: {
    color: '#E5B95C',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2
  },
  welcomeTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 12
  },
  welcomeDescription: {
    color: '#C1C9D5',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10
  },
  searchBox: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: -18,
    borderRadius: 12,
    height: 55,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3
  },
  searchIcon: {
    color: '#68758A',
    fontSize: 27,
    marginRight: 10
  },
  searchInput: {
    flex: 1,
    color: '#101A2C',
    fontSize: 14
  },
  section: {
    marginTop: 28,
    paddingHorizontal: 20
  },
  sectionTitle: {
    color: '#101A2C',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 16
  },
  category: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 22,
    marginRight: 9,
    borderWidth: 1,
    borderColor: '#E4E8EF'
  },
  categoryActive: {
    backgroundColor: '#101A2C',
    borderColor: '#101A2C'
  },
  categoryText: {
    color: '#536176',
    fontSize: 13,
    fontWeight: '600'
  },
  categoryTextActive: {
    color: '#FFFFFF'
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  bookCount: {
    color: '#7C8798',
    fontSize: 11,
    marginBottom: 16
  },
  bookCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
    flexDirection: 'row',
    elevation: 2
  },
  bookCover: {
    width: 105,
    height: 135,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8
  },
  bookIcon: {
    fontSize: 38
  },
  coverBrand: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: 'bold',
    marginTop: 15,
    letterSpacing: 1
  },
  bookInfo: {
    flex: 1,
    paddingLeft: 14,
    justifyContent: 'center'
  },
  bookCategory: {
    color: '#B48A38',
    fontSize: 10,
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  bookTitle: {
    color: '#101A2C',
    fontSize: 15,
    fontWeight: 'bold',
    marginTop: 7
  },
  bookAuthor: {
    color: '#7C8798',
    fontSize: 11,
    marginTop: 6
  },
  readButton: {
    backgroundColor: '#101A2C',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 7,
    alignSelf: 'flex-start',
    marginTop: 13
  },
  readButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold'
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 12,
    alignItems: 'center'
  },
  emptyIcon: {
    fontSize: 35
  },
  emptyTitle: {
    color: '#101A2C',
    fontWeight: 'bold',
    fontSize: 15,
    marginTop: 10
  },
  emptyText: {
    color: '#7C8798',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center'
  },
  footer: {
    backgroundColor: '#101A2C',
    marginTop: 35,
    padding: 25,
    alignItems: 'center'
  },
  footerTitle: {
    color: '#E5B95C',
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 2
  },
  footerText: {
    color: '#FFFFFF',
    fontSize: 12,
    marginTop: 8
  },
  footerCopyright: {
    color: '#8B95A5',
    fontSize: 10,
    marginTop: 18
  }
});
    
