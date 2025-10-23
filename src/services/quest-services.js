import util from "node:util";
import Quest from "../models/quest-model.js";
import Character from "../models/character-model.js";
import Instrument from "../models/instrument-model.js";
import { rollDice, convertTimeInMinsToHoursAndMinsString } from "../utils.js";

async function getAllQuests() {
  const allQuests = await Quest.find().sort({ day_number: "asc" });
  return allQuests;
}

async function createNewQuest() {
  const allCharacters = await getAllCharacters();

  await assignInstrumentsToAllCharacters(allCharacters);

  let timeInMins = 5 * 60;

  const messages = await initializeMessages(timeInMins);

  // Execute the "MORNING" phase
  executeMorningPhase(allCharacters, messages);
}

async function getAllCharacters() {
  const allCharacters = await Character.find();
  return allCharacters;
}

async function assignInstrumentsToAllCharacters(allCharacters) {
  const allInstruments = await Instrument.find();

  allInstruments.forEach((instrument) => {
    instrument.isAssignedTo1OrMoreCharacters = false;
  });

  let areAllInstrumentsAssignedToCharacters = false;

  while (!areAllInstrumentsAssignedToCharacters) {
    allCharacters.forEach((character) => {
      const randomInstrument =
        allInstruments[rollDice(allInstruments.length) - 1];

      character.equipment.instrument = randomInstrument.name;

      randomInstrument.isAssignedTo1OrMoreCharacters = true;
    });

    const unassignedInstrument = allInstruments.find(
      (instrument) => !instrument.isAssignedTo1OrMoreCharacters
    );

    if (!unassignedInstrument) {
      areAllInstrumentsAssignedToCharacters = true;
    }
  }
}

async function initializeMessages(timeInMins) {
  const newQuestDay = await getNewQuestDay();

  const messages = {
    day_number: newQuestDay.number,
    day_name: newQuestDay.name,
    start_time: convertTimeInMinsToHoursAndMinsString(timeInMins),
    end_time: "",
    characters_start: [],
    events: [],
    characters_end: [],
  };
  return messages;
}

async function getNewQuestDay() {
  const allQuests = await getAllQuests();

  const lastQuest = allQuests[allQuests.length - 1];
  const lastQuestDay = {
    number: lastQuest.day_number,
    name: lastQuest.day_week,
  };

  const newQuestDay = { number: lastQuestDay.number + 1, name: "" };
  switch (lastQuestDay.name) {
    case "monday": {
      newQuestDay.name = "tuesday";
      break;
    }

    case "tuesday": {
      newQuestDay.name = "wednesday";
      break;
    }

    case "wednesday": {
      newQuestDay.name = "thursday";
      break;
    }

    case "thursday": {
      newQuestDay.name = "friday";
      break;
    }

    case "friday": {
      newQuestDay.name = "saturday";
      break;
    }

    case "saturday": {
      newQuestDay.name = "sunday";
      break;
    }

    case "sunday": {
      newQuestDay.name = "monday";
      break;
    }
  }

  return newQuestDay;
}

function executeMorningPhase(allCharacters, messages) {
  messages.events.push({
    day_time: "morning",
    time: messages.start_time,
    messages: ["PREPARATION event starts"],
  });

  const randomlySelectedTeam = getRandomTeam(allCharacters);
  messages.characters_start = randomlySelectedTeam;

  const randomlySelectedTeamNames = randomlySelectedTeam.map(
    (character) => character.name
  );
  messages.events[0].messages.push(
    `${randomlySelectedTeamNames[0]}, ${randomlySelectedTeamNames[1]} & ${randomlySelectedTeamNames[2]} join the team`,
    "PREPARATION event ends"
  );
}

function getRandomTeam(allCharacters) {
  const randomlySelectedTeam = [];

  while (randomlySelectedTeam.length < 3) {
    const randomIndex = rollDice(allCharacters.length) - 1;

    randomlySelectedTeam.push(allCharacters.splice(randomIndex, 1)[0]);
  }

  return randomlySelectedTeam;
}

export default { getAllQuests, createNewQuest };
