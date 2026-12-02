import { useState, type FormEvent } from 'react';

type Props = {
  categories: string[];
  onSearch: (query: string, category: string) => void;
};

export function SearchForm({ categories, onSearch }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(query, category);
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <label htmlFor="search-query">Buscar vídeos</label>
      <input
        id="search-query"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Buscar por título"
      />
      <label htmlFor="category-filter">Categoría</label>
      <select
        id="category-filter"
        value={category}
        onChange={(event) => {
          setCategory(event.target.value);
          onSearch(query, event.target.value);
        }}
      >
        <option value="">Todas las categorías</option>
        {categories.map((availableCategory) => (
          <option key={availableCategory} value={availableCategory}>
            {availableCategory}
          </option>
        ))}
      </select>
      <button type="submit">Buscar</button>
    </form>
  );
}
