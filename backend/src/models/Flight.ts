import mongoose, { Schema } from "mongoose";

export interface FlightDocument {
  _id: mongoose.Types.ObjectId;
  trcUserId: mongoose.Types.ObjectId;
  flightNo: string;
  aircraftCode: string;
  aircraftModel?: string;
  aircraftType: string;
  origin: string;
  destination: string;
  location: string;
  stand: string;
  company: string;
  status: "ARRIVAL_ONLY" | "DEPARTURE_ONLY" | "ARRIVAL_AND_DEPARTURE" | "GROUND_SERVICE";
  etd?: Date;
  eta?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const flightSchema = new Schema<FlightDocument>(
  {
    trcUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    flightNo: { type: String, required: true },
    aircraftCode: { type: String, required: true },
    aircraftModel: String,
    aircraftType: { type: String, required: true },
    origin: { type: String, required: true },
    destination: { type: String, required: true },
    location: { type: String, required: true, index: true },
    stand: { type: String, required: true, uppercase: true, trim: true, minlength: 3, maxlength: 3 },
    company: { type: String, required: true, index: true },
    status: {
      type: String,
      enum: ["ARRIVAL_ONLY", "DEPARTURE_ONLY", "ARRIVAL_AND_DEPARTURE", "GROUND_SERVICE"],
      required: true,
    },
    etd: Date,
    eta: Date,
  },
  { timestamps: true },
);

flightSchema.index({ trcUserId: 1, createdAt: -1 });

export const FlightModel = mongoose.model<FlightDocument>("Flight", flightSchema);
