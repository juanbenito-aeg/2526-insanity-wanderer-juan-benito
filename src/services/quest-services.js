import Quest from "../models/quest-model.js";

async function getAllQuests() {
  const allQuests = await Quest.find();
  return allQuests;
}

async function createNewQuest() {
  // TODO
}

export default { getAllQuests, createNewQuest };
