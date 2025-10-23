import Quest from "../models/quest-model.js";
import Character from "../models/character-model.js";
import Instrument from "../models/instrument-model.js";
import { rollDice } from "../utils.js";

async function getAllQuests() {
  const allQuests = await Quest.find();
  return allQuests;
}

async function createNewQuest() {
  const allCharacters = await getAllCharacters();

  await assignInstrumentsToAllCharacters(allCharacters);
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

export default { getAllQuests, createNewQuest };
