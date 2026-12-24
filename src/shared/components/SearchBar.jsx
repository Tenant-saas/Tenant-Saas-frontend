import { SearchField } from '@heroui/react';

export default function SearchBar({ value, onChange, placeholder = 'Search records' }) {
  return (
    <SearchField
      aria-label={placeholder}
      className="w-full max-w-sm"
      value={value}
      variant="secondary"
      onChange={onChange}
    >
      <SearchField.Group>
        <SearchField.SearchIcon />
        <SearchField.Input className="w-full" placeholder={placeholder} />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>
  );
}
