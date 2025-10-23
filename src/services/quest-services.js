import Quest from "../models/quest-model.js";

async function getAllQuests() {
  const allQuests = await Quest.find();
  return allQuests;
}

export default { getAllQuests };
