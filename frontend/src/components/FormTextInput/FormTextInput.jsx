import PropTypes from "prop-types";
import "./FormTextInput.css";

function FormTextInput({
  label,
  name,
  value,
  onChange,
  onBlur,
  hint,
  error,
  type,
}) {
  return (
    <label className="form-field">
      {label}
      <input
        name={name}
        type={type}
        value={value ?? ""}
        onChange={(e) => {
          const raw = e.target.value;
          onChange(type === "number" ? (raw === "" ? "" : Number(raw)) : raw);
        }}
        onBlur={onBlur}
        aria-invalid={error ? "true" : "false"}
        className={error ? "has-error" : ""}
      />
      {error ? (
        <span className="field-error">{error}</span>
      ) : (
        hint && <span className="field-hint">{hint}</span>
      )}
    </label>
  );
}

FormTextInput.propTypes = {
  label: PropTypes.string.isRequired,
  name: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  onBlur: PropTypes.func,
  hint: PropTypes.string,
  error: PropTypes.string,
  type: PropTypes.oneOf(["text", "number"]),
};

FormTextInput.defaultProps = {
  name: undefined,
  value: "",
  onBlur: undefined,
  hint: "",
  error: "",
  type: "text",
};

export default FormTextInput;
