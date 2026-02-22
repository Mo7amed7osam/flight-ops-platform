import mongoose, { Schema } from "mongoose";

export interface AircraftDocument {
  _id: mongoose.Types.ObjectId;
  code: string;
  model: string;
  baseLocation: string;
  active: boolean;
}

const aircraftSchema = new Schema<AircraftDocument>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, index: true },
    model: { type: String, required: true },
    baseLocation: { type: String, required: true, default: "CAI" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const AircraftModel = mongoose.model<AircraftDocument>("Aircraft", aircraftSchema);
