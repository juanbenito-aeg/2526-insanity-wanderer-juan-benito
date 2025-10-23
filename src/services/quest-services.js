import Quest from "../models/quest-model.js";
import Character from "../models/character-model.js";
import Instrument from "../models/instrument-model.js";
import { convertTimeInMinsToHoursAndMinsString, rollDice } from "../utils.js";

async function getAllQuests() {
  const allQuests = await Quest.find().sort({ day_number: "asc" });
  return allQuests;
}

async function createNewQuest() {
  const allCharacters = await getAllCharacters();

  await assignInstrumentsToAllCharacters(allCharacters);

  let timeInMins = 5 * 60;

  const messages = initializeMessages(timeInMins);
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

export default { getAllQuests, createNewQuest };
