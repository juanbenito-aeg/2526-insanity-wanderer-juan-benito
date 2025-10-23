import mongoose from "mongoose";

const instrumentSchema = new mongoose.Schema({
  name: String,
  description: String,
});

const Instrument = mongoose.model("Instrument", instrumentSchema);
export default Instrument;
