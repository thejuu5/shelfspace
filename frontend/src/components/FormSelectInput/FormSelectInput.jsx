import PropTypes from "prop-types";
import "./FormSelectInput.css";

function FormSelectInput({
  label,
  name,
  value,
  onChange,
  onBlur,
  options,
  hint,
  error,
  numeric,
  optionLabel,
}) {
  return (
    <label className="form-field">
      {label}
      <select
        name={name}
        value={value ?? ""}
        onChange={(e) =>
          onChange(numeric ? Number(e.target.value) : e.target.value)
        }
        onBlur={onBlur}
        aria-invalid={error ? "true" : "false"}
        className={error ? "has-error" : ""}
      >
        <option value="" disabled>
          Select...
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {optionLabel ? optionLabel(o) : o}
          </option>
        ))}
      </select>
      {error ? (
        <span className="field-error">{error}</span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </label>
  );
}

FormSelectInput.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  options: PropTypes.arrayOf(
    PropTypes.oneOfType([PropTypes.string, PropTypes.number])
  ).isRequired,
  hint: PropTypes.string,
  error: PropTypes.string,
  numeric: PropTypes.bool,
  optionLabel: PropTypes.func,
};

FormSelectInput.defaultProps = {
  name: undefined,
  value: "",
  onBlur: undefined,
  hint: "",
  error: "",
  numeric: false,
  optionLabel: undefined,
};

export default FormSelectInput;
