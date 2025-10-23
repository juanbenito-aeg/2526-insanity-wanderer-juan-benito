import questServices from "../services/quest-services.js";

async function getAllQuests(req, res) {
  const allQuests = await questServices.getAllQuests();
  res.send(allQuests);
}

export default { getAllQuests };
