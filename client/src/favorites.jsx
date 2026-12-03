import { createContext, useContext, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';

const storageKey = 'folio-favorites';
const FavoritesContext = createContext(null);

function readFavorites() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved.filter(book =>
      typeof book?._id === 'string' && typeof book.title === 'string') : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const [books, setBooks] = useState(readFavorites);

  useEffect(() => {
    function sync(event) {
      if (event.storageArea === window.localStorage && (event.key === storageKey || event.key === null)) {
        setBooks(readFavorites());
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function toggle(book) {
    const { _id, title, authors, coverPath, category } = book;
    const next = books.some(saved => saved._id === _id)
      ? books.filter(saved => saved._id !== _id)
      : [...books, { _id, title, authors, coverPath, category }];
    setBooks(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep favorites usable for this visit when storage is unavailable.
    }
  }

  return <FavoritesContext.Provider value={{ books, toggle }}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  return useContext(FavoritesContext);
}

export function FavoriteButton({ book }) {
  const { books, toggle } = useFavorites();
  const saved = books.some(item => item._id === book._id);
  return <button type="button" className="favorite-button" aria-label={'Favorite ' + book.title}
    aria-pressed={saved} title={saved ? 'Remove from favorites' : 'Add to favorites'} onClick={() => toggle(book)}>
    <Heart size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
  </button>;
}
