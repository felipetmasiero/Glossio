import "./Input.css";

export function Input({
  id,
  value,
  onChange,
  placeholder = "",
  className = "",
  type = "text",
  icon = null,
  disabled = false,
  ariaLabel,
  name,
  autoComplete,
  required,
  minLength
}) {

  return (

    <div className={`input-wrapper ${className}`}>

      {icon && <span className="input-icon">{icon}</span>}

      <input
        id={id}
        type={type}
        className={`input ${icon ? "input--with-icon" : ""}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        name={name}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
        aria-label={ariaLabel || (!id ? placeholder : undefined)}
      />

    </div>

  );

}