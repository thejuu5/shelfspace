import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import {
  STATUS_VALUES,
  CONDITION_VALUES,
  MEDIA_TYPES,
  BOOK_FORMATS,
  MOVIE_FORMATS,
  MOVIE_RATINGS,
  MOVIE_GENRES,
  VG_ESRB,
  VG_GENRES,
  TG_AGE_RATINGS,
  TG_PLAYTIMES,
  TG_GENRES,
  statusLabel,
} from "../../constants/mediaOptions";
import { TYPE_ICONS } from "../../constants/typeIcons";
import FormTextInput from "../FormTextInput/FormTextInput";
import FormSelectInput from "../FormSelectInput/FormSelectInput";
import FormSection from "../FormSection/FormSection";
import "./MediaItemForm.css";

const emptyForm = {
  title: "",
  genre: "",
  releaseYear: "",
  status: STATUS_VALUES[0],
  condition: "Good",
};

const PERSON_NAME = /^[A-Za-z][A-Za-z\s.,'-]*$/;

function requiredText(value, message) {
  return String(value ?? "").trim() ? "" : message;
}

function personName(value, label) {
  const text = String(value ?? "").trim();
  if (!text) return `Please enter ${label}.`;
  if (!PERSON_NAME.test(text))
    return `${label[0].toUpperCase()}${label.slice(1)} can only contain letters, spaces, hyphens, apostrophes and periods. Please remove any numbers or symbols.`;
  return "";
}

function numberInRange(value, min, max, label) {
  if (value === "" || value === undefined || value === null)
    return `Please enter ${label}.`;
  if (!Number.isInteger(value) || value < min || value > max)
    return `Please enter ${label} as a whole number from ${min} to ${max}.`;
  return "";
}

function chooseOne(value, label) {
  return value === "" || value === undefined || value === null
    ? `Please choose ${label}.`
    : "";
}

function checkField(field, form) {
  const v = form[field];
  const year = new Date().getFullYear();
  switch (field) {
    case "title":
      return requiredText(v, "Please enter a title.");
    case "author":
      return personName(v, "the author's name");
    case "director":
      return personName(v, "the director's name");
    case "designer":
      return personName(v, "the designer's name");
    case "genre":
      return form.mediaType === "Book" ? bookGenre(v) : chooseOne(v, "a genre");
    case "publisher":
      return requiredText(v, "Please enter the publisher.");
    case "developer":
      return requiredText(v, "Please enter the developer.");
    case "platform":
      return requiredText(v, "Please enter the platform.");
    case "releaseYear":
      return numberInRange(v, 1000, year, "a four-digit release year");
    case "isbn": {
      const digits = String(v ?? "").replace(/[-\s]/g, "");
      if (!digits) return "Please enter the ISBN.";
      if (!/^(\d{13}|\d{9}[\dXx])$/.test(digits))
        return "An ISBN has 10 or 13 digits. Hyphens are fine, but please remove any other letters or symbols.";
      return "";
    }
    case "upc":
      return /^\d{12}$/.test(String(v ?? ""))
        ? ""
        : "A UPC is exactly 12 digits. Please use numbers only, with no spaces, letters or dashes.";
    case "pageCount":
      return numberInRange(v, 10, 2000, "the page count");
    case "runtimeMinutes":
      return numberInRange(v, 75, 180, "the runtime in minutes");
    case "minPlayers":
      return numberInRange(v, 1, 2, "the minimum number of players");
    case "maxPlayers": {
      const msg = numberInRange(v, 2, 8, "the maximum number of players");
      if (msg) return msg;
      if (form.minPlayers !== "" && v < form.minPlayers)
        return "The maximum number of players cannot be lower than the minimum.";
      return "";
    }
    case "format":
      return chooseOne(v, "a format");
    case "rating":
      return chooseOne(v, "a rating");
    case "esrbRating":
      return chooseOne(v, "an ESRB rating");
    case "ageRating":
      return chooseOne(v, "an age rating");
    case "playTimeMinutes":
      return chooseOne(v, "a play time");
    case "status":
      return chooseOne(v, "a status");
    default:
      return "";
  }
}

function bookGenre(v) {
  const text = String(v ?? "").trim();
  if (!text) return "Please enter a genre, like Fantasy or Mystery.";
  if (!PERSON_NAME.test(text))
    return "A genre should be words only, like Fantasy or Mystery. Please remove any numbers or symbols.";
  return "";
}

const FIELDS_BY_TYPE = {
  Book: [
    "title",
    "author",
    "genre",
    "publisher",
    "releaseYear",
    "isbn",
    "pageCount",
    "format",
  ],
  Movie: [
    "title",
    "director",
    "genre",
    "releaseYear",
    "upc",
    "runtimeMinutes",
    "rating",
    "format",
  ],
  "Video Game": [
    "title",
    "developer",
    "publisher",
    "genre",
    "releaseYear",
    "upc",
    "platform",
    "esrbRating",
  ],
  "Tabletop Game": [
    "title",
    "designer",
    "publisher",
    "genre",
    "releaseYear",
    "upc",
    "ageRating",
    "minPlayers",
    "maxPlayers",
    "playTimeMinutes",
  ],
};

function MediaItemForm({ initialValues, onSubmit, submitLabel, onDelete }) {
  const navigate = useNavigate();
  const isAdd = !initialValues;
  const startingForm = { ...emptyForm, ...initialValues };
  const [mediaType, setMediaType] = useState(initialValues?.mediaType || "");
  const [form, setForm] = useState(startingForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const isDirty =
    JSON.stringify(form) !== JSON.stringify(startingForm) && mediaType !== "";

  function update(field, value, live = false) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSuccess("");
    if (live) setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function chooseType(type) {
    setForm({ ...emptyForm });
    setError("");
    setTouched({});
    setSubmitted(false);
    setMediaType(type);
  }

  function handleDiscard() {
    if (
      isDirty &&
      !window.confirm(
        "Are you sure you want to discard your changes? Anything you have typed will be lost."
      )
    )
      return;
    if (isAdd) {
      setForm({ ...emptyForm });
      setError("");
      setTouched({});
      setSubmitted(false);
    } else {
      navigate("/library/browse");
    }
  }

  const values = { ...form, mediaType };
  const fieldErrors = {};
  [...(FIELDS_BY_TYPE[mediaType] || []), "status"].forEach((field) => {
    const msg = checkField(field, values);
    if (msg) fieldErrors[field] = msg;
  });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitted(true);
    if (Object.keys(fieldErrors).length > 0) {
      setError(
        "Some fields need your attention. Please fix the highlighted fields and try again."
      );
      setTimeout(() => {
        document.querySelector('[aria-invalid="true"]')?.focus();
      }, 0);
      return;
    }
    try {
      await onSubmit({ ...form, mediaType });
      if (isAdd) {
        setSuccess(
          `"${form.title.trim()}" was added to your library successfully! You can add another item below, or head back to your library to see it.`
        );
        setForm({ ...emptyForm });
        setTouched({});
        setSubmitted(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  }

  const f = (field, live = false) => ({
    name: field,
    value: form[field],
    onChange: (v) => update(field, v, live),
    onBlur: () => setTouched((prev) => ({ ...prev, [field]: true })),
    error: touched[field] || submitted ? fieldErrors[field] : "",
  });
  // Text fields check what is typed as the person types; numbers and
  // dropdowns check once the person leaves the field.
  const t = (field) => f(field, true);

  const typePicker = (
    <div className="add-panel">
      <p className="add-step">Step 1: pick a type</p>
      <h2>What are you adding?</h2>
      <div className="type-grid">
        {MEDIA_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className={`type-card${type === mediaType ? " selected" : ""}`}
            onClick={() => chooseType(type)}
          >
            <span className="type-card-icon">{TYPE_ICONS[type]}</span>
            {type}
          </button>
        ))}
      </div>
    </div>
  );

  const formCard = (
    <form className="media-item-form" onSubmit={handleSubmit} noValidate>
      <div className="media-form-header">
        <h2>
          <span className="type-card-icon small">{TYPE_ICONS[mediaType]}</span>
          {isAdd ? `Adding a ${mediaType.toLowerCase()}` : mediaType}
        </h2>
      </div>
      {error && <p className="media-form-error">{error}</p>}

      {mediaType === "Book" && (
        <>
          <FormSection title="Basics">
            <FormTextInput label="Title" {...t("title")} />
            <FormTextInput label="Author" {...t("author")} />
            <FormTextInput label="Genre" {...t("genre")} />
            <FormTextInput label="Publisher" {...t("publisher")} />
            <FormTextInput
              label="Series (optional)"
              name="series"
              value={form.series}
              onChange={(v) => update("series", v)}
            />
            <FormTextInput
              label="Release year"
              type="number"
              hint="Enter a four-digit year, no later than this year."
              {...f("releaseYear")}
            />
          </FormSection>
          <FormSection title="Details">
            <FormTextInput label="ISBN" {...t("isbn")} />
            <FormTextInput
              label="Page count"
              type="number"
              hint="Enter a whole number of pages from 10 to 2000."
              {...f("pageCount")}
            />
            <FormSelectInput
              label="Format"
              options={BOOK_FORMATS}
              {...f("format")}
            />
          </FormSection>
        </>
      )}

      {mediaType === "Movie" && (
        <>
          <FormSection title="Basics">
            <FormTextInput label="Title" {...t("title")} />
            <FormTextInput label="Director" {...t("director")} />
            <FormSelectInput
              label="Genre"
              options={MOVIE_GENRES}
              {...f("genre")}
            />
            <FormTextInput
              label="Release year"
              type="number"
              hint="Enter a four-digit year, no later than this year."
              {...f("releaseYear")}
            />
          </FormSection>
          <FormSection title="Details">
            <FormTextInput
              label="UPC (12 digits)"
              hint="Enter the 12 digits under the barcode, numbers only."
              {...t("upc")}
            />
            <FormTextInput
              label="Runtime (minutes)"
              type="number"
              hint="Enter a whole number of minutes from 75 to 180."
              {...f("runtimeMinutes")}
            />
            <FormSelectInput
              label="Rating"
              options={MOVIE_RATINGS}
              {...f("rating")}
            />
            <FormSelectInput
              label="Format"
              options={MOVIE_FORMATS}
              {...f("format")}
            />
          </FormSection>
        </>
      )}

      {mediaType === "Video Game" && (
        <>
          <FormSection title="Basics">
            <FormTextInput label="Title" {...t("title")} />
            <FormTextInput label="Developer" {...t("developer")} />
            <FormTextInput label="Publisher" {...t("publisher")} />
            <FormSelectInput
              label="Genre"
              options={VG_GENRES}
              {...f("genre")}
            />
            <FormTextInput
              label="Release year"
              type="number"
              hint="Enter a four-digit year, no later than this year."
              {...f("releaseYear")}
            />
          </FormSection>
          <FormSection title="Details">
            <FormTextInput
              label="UPC (12 digits)"
              hint="Enter the 12 digits under the barcode, numbers only."
              {...t("upc")}
            />
            <FormTextInput label="Platform" {...t("platform")} />
            <FormSelectInput
              label="ESRB rating"
              options={VG_ESRB}
              {...f("esrbRating")}
            />
          </FormSection>
        </>
      )}

      {mediaType === "Tabletop Game" && (
        <>
          <FormSection title="Basics">
            <FormTextInput label="Title" {...t("title")} />
            <FormTextInput label="Designer" {...t("designer")} />
            <FormTextInput label="Publisher" {...t("publisher")} />
            <FormSelectInput
              label="Genre"
              options={TG_GENRES}
              {...f("genre")}
            />
            <FormTextInput
              label="Release year"
              type="number"
              hint="Enter a four-digit year, no later than this year."
              {...f("releaseYear")}
            />
          </FormSection>
          <FormSection title="Details">
            <FormTextInput
              label="UPC (12 digits)"
              hint="Enter the 12 digits under the barcode, numbers only."
              {...t("upc")}
            />
            <FormSelectInput
              label="Age rating"
              options={TG_AGE_RATINGS}
              {...f("ageRating")}
            />
            <FormTextInput
              label="Min players"
              type="number"
              hint="Enter 1 or 2."
              {...f("minPlayers")}
            />
            <FormTextInput
              label="Max players"
              type="number"
              hint="Enter 2 to 8, and not fewer than the minimum players."
              {...f("maxPlayers")}
            />
            <FormSelectInput
              label="Play time (minutes)"
              options={TG_PLAYTIMES}
              numeric
              {...f("playTimeMinutes")}
            />
          </FormSection>
        </>
      )}

      <FormSection title="Status">
        <FormSelectInput
          label="Status"
          options={STATUS_VALUES}
          optionLabel={(o) => statusLabel(mediaType, o)}
          {...f("status")}
        />
        <FormSelectInput
          label="Condition"
          options={CONDITION_VALUES}
          {...f("condition")}
        />
      </FormSection>

      <div className="media-form-actions">
        <button type="submit">{submitLabel}</button>
        <button type="button" onClick={handleDiscard}>
          Discard changes
        </button>
        {onDelete && (
          <button
            type="button"
            className="media-form-delete"
            onClick={onDelete}
          >
            Delete item
          </button>
        )}
      </div>
    </form>
  );

  if (!isAdd)
    return (
      <main className="edit-item-layout">
        <Link to="/library/browse" className="back-link">
          ← Back to your library
        </Link>
        <div className="add-panel">{formCard}</div>
      </main>
    );

  return (
    <main className="add-item-page">
      <Link to="/library" className="back-link">
        ← Back to your library
      </Link>
      {success && (
        <div className="media-form-success" role="status">
          <p>{success}</p>
          <Link to="/library/browse">View my library</Link>
        </div>
      )}
      <div className="add-item-layout">
        {typePicker}
        <div className="add-panel">
          <p className="add-step">Step 2: fill in details</p>
          {mediaType ? (
            formCard
          ) : (
            <p className="add-placeholder">
              Choose what you are adding in step 1 and the details form will
              appear here.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

MediaItemForm.propTypes = {
  initialValues: PropTypes.object,
  onSubmit: PropTypes.func.isRequired,
  submitLabel: PropTypes.string.isRequired,
  onDelete: PropTypes.func,
};

MediaItemForm.defaultProps = {
  initialValues: null,
  onDelete: null,
};

export default MediaItemForm;
