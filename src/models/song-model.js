import mongoose from "mongoose";

const songSchema = new mongoose.Schema({
  name: String,
  description: String,
  time: number,
  instruments: [String],
});

const Song = mongoose.model("Song", songSchema);
export default Song;
