import questServices from "../services/quest-services.js";

async function getAllQuests(req, res) {
  const allQuests = await questServices.getAllQuests();
  res.send(allQuests);
}

async function createNewQuest(req, res) {
  const newQuest = await questServices.createNewQuest();
  res.status(201).send(newQuest);
}

export default { getAllQuests, createNewQuest };
