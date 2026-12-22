export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search by job title, company, or location...',
  buttonLabel = 'Search Jobs',
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(value);
    }
  };

  return (
    <form className="search-bar-form" onSubmit={handleFormSubmit}>
      <input
        type="text"
        className="search-bar-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <button type="submit" className="btn btn-primary">
        {buttonLabel}
      </button>
    </form>
  );
}
