import { HydratedDocument, Model, Schema, SchemaTypeOptions, model, models } from "mongoose";

interface EventDocumentShape {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

type EventDocument = HydratedDocument<EventDocumentShape>;
type EventModel = Model<EventDocumentShape>;
type RequiredEventStringField =
  | "title"
  | "description"
  | "overview"
  | "image"
  | "venue"
  | "location"
  | "date"
  | "time"
  | "mode"
  | "audience"
  | "organizer";

const requiredStringFields: RequiredEventStringField[] = [
  "title",
  "description",
  "overview",
  "image",
  "venue",
  "location",
  "date",
  "time",
  "mode",
  "audience",
  "organizer",
];

const createRequiredStringField = (fieldName: string): SchemaTypeOptions<string> => ({
  type: String,
  required: true,
  trim: true,
  validate: {
    validator: (value: string): boolean => value.trim().length > 0,
    message: `${fieldName} cannot be empty.`,
  },
});

const isNonEmptyStringArray = (values: string[]): boolean =>
  Array.isArray(values) &&
  values.length > 0 &&
  values.every((value) => typeof value === "string" && value.trim().length > 0);

const slugify = (title: string): string => {
  const slug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  if (!slug) {
    throw new Error("Title must contain at least one alphanumeric character.");
  }

  return slug;
};

const normalizeDateToIso = (dateInput: string): string => {
  const parsedDate = new Date(dateInput);

  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("Date must be a valid date value.");
  }

  return parsedDate.toISOString();
};

const normalizeTime = (timeInput: string): string => {
  const normalizedInput = timeInput.trim().toLowerCase();
  const match = normalizedInput.match(/^(\d{1,2}):(\d{2})(?:\s*([ap]m))?$/);

  if (!match) {
    throw new Error("Time must match HH:mm or h:mm AM/PM format.");
  }

  const [, hourValue, minuteValue, meridiem] = match;
  let hours = Number(hourValue);
  const minutes = Number(minuteValue);

  if (minutes < 0 || minutes > 59) {
    throw new Error("Time minutes must be between 00 and 59.");
  }

  if (meridiem) {
    if (hours < 1 || hours > 12) {
      throw new Error("Time hour must be between 1 and 12 for AM/PM input.");
    }
    if (meridiem === "pm" && hours !== 12) {
      hours += 12;
    }
    if (meridiem === "am" && hours === 12) {
      hours = 0;
    }
  } else if (hours < 0 || hours > 23) {
    throw new Error("Time hour must be between 00 and 23.");
  }

  return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
};

const eventSchema = new Schema<EventDocumentShape, EventModel>(
  {
    title: createRequiredStringField("title"),
    slug: {
      type: String,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: createRequiredStringField("description"),
    overview: createRequiredStringField("overview"),
    image: createRequiredStringField("image"),
    venue: createRequiredStringField("venue"),
    location: createRequiredStringField("location"),
    date: createRequiredStringField("date"),
    time: createRequiredStringField("time"),
    mode: createRequiredStringField("mode"),
    audience: createRequiredStringField("audience"),
    agenda: {
      type: [String],
      required: true,
      validate: {
        validator: isNonEmptyStringArray,
        message: "agenda must contain at least one non-empty item.",
      },
    },
    organizer: createRequiredStringField("organizer"),
    tags: {
      type: [String],
      required: true,
      validate: {
        validator: isNonEmptyStringArray,
        message: "tags must contain at least one non-empty item.",
      },
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ slug: 1 }, { unique: true });

eventSchema.pre("save", function (this: EventDocument) {
  // Enforce required string fields and normalize whitespace before save.
  for (const fieldName of requiredStringFields) {
    const value = this[fieldName];
    const normalized = value.trim();

    if (!normalized) {
      throw new Error(`${fieldName} is required and cannot be empty.`);
    }

    this[fieldName] = normalized;
  }
  // Generate a URL-safe slug only when title changes.
  if (this.isModified("title")) {
    this.slug = slugify(this.title);
  }

  // Normalize schedule fields before persistence for consistent querying.
  this.date = normalizeDateToIso(this.date);
  this.time = normalizeTime(this.time);

  // Keep array content normalized and reject empty values.
  this.agenda = this.agenda.map((item) => item.trim());
  this.tags = this.tags.map((item) => item.trim());

  if (!isNonEmptyStringArray(this.agenda) || !isNonEmptyStringArray(this.tags)) {
    throw new Error("agenda and tags must contain non-empty values.");
  }
});

export const Event = (models.Event as EventModel) || model<EventDocumentShape, EventModel>("Event", eventSchema);
