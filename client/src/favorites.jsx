import { createContext, useContext, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const FavoritesContext = createContext(null);

function readFavorites(storageKey) {
  if (!storageKey) return [];
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved.filter(book =>
      typeof book?._id === 'string' && typeof book.title === 'string') : [];
  } catch {
    return [];
  }
}

export function FavoritesProvider({ userId, loading, children }) {
  const storageKey = userId ? 'folio-favorites:' + userId : null;
  const [favorites, setFavorites] = useState(() => ({ storageKey, books: readFavorites(storageKey) }));
  const { books } = favorites;
  if (favorites.storageKey !== storageKey) {
    setFavorites({ storageKey, books: readFavorites(storageKey) });
  }

  useEffect(() => {
    if (!storageKey) return;
    function sync(event) {
      if (event.storageArea === window.localStorage && (event.key === storageKey || event.key === null)) {
        setFavorites({ storageKey, books: readFavorites(storageKey) });
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [storageKey]);

  function toggle(book) {
    if (!storageKey) return;
    const { _id, title, authors, coverPath, category } = book;
    const next = books.some(saved => saved._id === _id)
      ? books.filter(saved => saved._id !== _id)
      : [...books, { _id, title, authors, coverPath, category }];
    setFavorites({ storageKey, books: next });
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // Keep favorites usable for this visit when storage is unavailable.
    }
  }

  return <FavoritesContext.Provider value={{ books, toggle, signedIn: Boolean(userId), loading }}>
    {children}
  </FavoritesContext.Provider>;
}

export function useFavorites() {
  return useContext(FavoritesContext);
}

export function FavoriteButton({ book }) {
  const { books, toggle, signedIn, loading } = useFavorites();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const saved = books.some(item => item._id === book._id);
  function select() {
    if (!signedIn) {
      navigate('/login', { state: { returnTo: pathname + search, required: true } });
      return;
    }
    toggle(book);
  }
  return <button type="button" className="favorite-button" aria-label={'Favorite ' + book.title}
    disabled={loading} aria-pressed={saved} title={saved ? 'Remove from favorites' : 'Add to favorites'} onClick={select}>
    <Heart size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
  </button>;
}
