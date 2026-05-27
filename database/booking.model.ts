import { HydratedDocument, Model, Schema, Types, model, models } from "mongoose";

import { Event } from "./event.model";

interface BookingDocumentShape {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

type BookingDocument = HydratedDocument<BookingDocumentShape>;
type BookingModel = Model<BookingDocumentShape>;

const isValidEmail = (email: string): boolean => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email.trim());
};

const bookingSchema = new Schema<BookingDocumentShape, BookingModel>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "eventId is required."],
    },
    email: {
      type: String,
      required: [true, "email is required."],
      trim: true,
      lowercase: true,
      validate: {
        validator: isValidEmail,
        message: "email must be a valid email address.",
      },
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ eventId: 1 });

bookingSchema.pre("save", async function (this: BookingDocument) {
  // Guard referential integrity by ensuring eventId points to an existing Event.
  if (this.isModified("eventId")) {
    const eventExists = await Event.exists({ _id: this.eventId });

    if (!eventExists) {
      throw new Error("Referenced event does not exist.");
    }
  }
});

export const Booking =
  (models.Booking as BookingModel) || model<BookingDocumentShape, BookingModel>("Booking", bookingSchema);
