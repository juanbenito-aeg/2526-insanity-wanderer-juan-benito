import mongoose from "mongoose";

const questSchema = new mongoose.Schema({
  day_number: Number,
  day_week: String,
  start_time: String,
  end_time: String,
  characters: [String],
});

const Quest = mongoose.model("Quest", questSchema);
export default Quest;
