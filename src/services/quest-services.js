import util from "node:util";
import Quest from "../models/quest-model.js";
import Character from "../models/character-model.js";
import Instrument from "../models/instrument-model.js";
import Song from "../models/song-model.js";
import { rollDice, convertTimeInMinsToHoursAndMinsString } from "../utils.js";

async function getAllQuests() {
  const allQuests = await Quest.find().sort({ day_number: "asc" });
  return allQuests;
}

async function createNewQuest() {
  const allCharacters = await Character.find();
  const allInstruments = await Instrument.find();
  const allQuests = await getAllQuests();
  const allSongs = await Song.find();

  await assignInstrumentsToAllCharacters(allCharacters, allInstruments);

  const questTeam = [];

  let timeInMins = 5 * 60;

  const messages = await initializeMessages(timeInMins);

  // Execute the "MORNING" phase
  executeMorningPhase(allCharacters, questTeam, messages);

  // Execute the "MIDDAY" phase
  timeInMins = executeMiddayPhase(questTeam, messages, timeInMins);

  // Execute the "NIGHTFALL" phase
  timeInMins = executeNightfallPhase(messages, timeInMins);

  // Execute the "NIGHT" phase
  timeInMins = executeNightPhase(questTeam, messages, timeInMins, allSongs);

  // Fill the "end_time" & "characters_end" properties of the "messages" object
  messages.end_time = convertTimeInMinsToHoursAndMinsString(timeInMins);
  messages.characters_end = questTeam;

  logMessages(messages);

  const newQuest = await saveNewQuestToDB(questTeam, messages);
  return newQuest;
}

async function assignInstrumentsToAllCharacters(allCharacters, allInstruments) {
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

function executeMorningPhase(allCharacters, questTeam, messages) {
  messages.events.push({
    day_time: "morning",
    time: messages.start_time,
    messages: ["PREPARATION event starts"],
  });

  setQuestTeam(allCharacters, questTeam);
  messages.characters_start = JSON.parse(JSON.stringify(questTeam));

  const questTeamCharacterNames = questTeam.map((character) => character.name);
  messages.events[0].messages.push(
    `${questTeamCharacterNames[0]}, ${questTeamCharacterNames[1]} & ${questTeamCharacterNames[2]} join the team`,
    "PREPARATION event ends"
  );
}

function setQuestTeam(allCharacters, questTeam) {
  while (questTeam.length < 3) {
    const randomIndex = rollDice(allCharacters.length) - 1;

    questTeam.push(allCharacters.splice(randomIndex, 1)[0]);
  }
}

function executeMiddayPhase(questTeam, messages, timeInMins) {
  timeInMins += 7 * 60;

  messages.events.push({
    day_time: "afternoon",
    time: convertTimeInMinsToHoursAndMinsString(timeInMins),
    messages: [],
  });

  const middayPhaseMessages = messages.events[1].messages;

  let { elapsedTimeInMins, timeInMins: currentTimeInMins } =
    executeCrossingEvent(questTeam, middayPhaseMessages, timeInMins);

  executeStaminaLossEvent(questTeam, middayPhaseMessages, elapsedTimeInMins);

  currentTimeInMins = executeStopEvent(middayPhaseMessages, currentTimeInMins);

  return currentTimeInMins;
}

function executeCrossingEvent(questTeam, middayPhaseMessages, timeInMins) {
  middayPhaseMessages.push("CROSSING event starts");

  const walkedKilometers = rollDice(10);
  middayPhaseMessages.push(`The team walks ${walkedKilometers} kms`);

  const characterWithGreatestWeight = {
    name: "",
    weight: 0,
  };

  questTeam.forEach((character) => {
    if (character.equipment.weight > characterWithGreatestWeight.weight) {
      characterWithGreatestWeight.name = character.name;
      characterWithGreatestWeight.weight = character.equipment.weight;
    }
  });

  middayPhaseMessages.push(
    `The slowest member is ${characterWithGreatestWeight.name} with a weight of ${characterWithGreatestWeight.weight} kgs`
  );

  const elapsedTimeInMins =
    walkedKilometers * characterWithGreatestWeight.weight;
  middayPhaseMessages.push(`Time spent: ${elapsedTimeInMins} minutes`);

  timeInMins += elapsedTimeInMins;
  middayPhaseMessages.push(
    `Current time is ${convertTimeInMinsToHoursAndMinsString(timeInMins)}`,
    "CROSSING event ends"
  );

  const crossingEventData = {
    elapsedTimeInMins,
    timeInMins,
  };
  return crossingEventData;
}

function executeStaminaLossEvent(
  questTeam,
  middayPhaseMessages,
  elapsedTimeInMins
) {
  middayPhaseMessages.push("STAMINA LOSS event starts");

  const staminaToTakeFromCharacters = Math.round(elapsedTimeInMins / 30);

  questTeam.forEach((character) => {
    character.stamina -= staminaToTakeFromCharacters;
  });

  middayPhaseMessages.push(
    `Each member loses ${staminaToTakeFromCharacters} points of stamina`,
    "STAMINA LOSS event ends"
  );
}

function executeStopEvent(middayPhaseMessages, timeInMins) {
  middayPhaseMessages.push("STOP event starts");

  const HOURS_STOPPED = 5;

  timeInMins += HOURS_STOPPED * 60;

  middayPhaseMessages.push(
    `The team makes a stop of ${HOURS_STOPPED} hours`,
    `Current time is ${convertTimeInMinsToHoursAndMinsString(timeInMins)}`,
    "STOP event ends"
  );

  return timeInMins;
}

function executeNightfallPhase(messages, timeInMins) {
  messages.events.push({
    day_time: "nightfall",
    time: convertTimeInMinsToHoursAndMinsString(timeInMins),
    messages: [],
  });

  const nightfallPhaseMessages = messages.events[2].messages;

  const currentTimeInMins = executeBonfireEvent(
    nightfallPhaseMessages,
    timeInMins
  );

  return currentTimeInMins;
}

function executeBonfireEvent(nightfallPhaseMessages, timeInMins) {
  nightfallPhaseMessages.push("BONFIRE event starts");

  const HOURS_RECOLLECTING_MATERIALS = 1;

  timeInMins += HOURS_RECOLLECTING_MATERIALS * 60;

  nightfallPhaseMessages.push(
    `The team spends ${HOURS_RECOLLECTING_MATERIALS} hour on recollecting materials`,
    "The team lights the bonfire",
    `Current time is ${convertTimeInMinsToHoursAndMinsString(timeInMins)}`,
    "BONFIRE event ends"
  );

  return timeInMins;
}

function executeNightPhase(questTeam, messages, timeInMins, allSongs) {
  messages.events.push({
    day_time: "night",
    time: convertTimeInMinsToHoursAndMinsString(timeInMins),
    messages: [],
  });

  const nightPhaseMessages = messages.events[3].messages;

  let currentTimeInMins = executeDrinkEvent(
    questTeam,
    nightPhaseMessages,
    timeInMins
  );

  currentTimeInMins = executeChantEvent(
    questTeam,
    nightPhaseMessages,
    currentTimeInMins,
    allSongs
  );

  return currentTimeInMins;
}

function executeDrinkEvent(questTeam, nightPhaseMessages, timeInMins) {
  nightPhaseMessages.push("DRINK event starts");

  const xBottlesDrunkMessages = [];
  const xStaminaPointsLostMessages = [];

  questTeam.forEach((character) => {
    const drunkBottles = rollDice(3);

    xBottlesDrunkMessages.push(
      `${character.name} drinks ${drunkBottles} bottle(s) of ${character.favourite_drink}`
    );

    const staminaToTakeFromCharacter = drunkBottles * 2;
    character.stamina -= staminaToTakeFromCharacter;

    xStaminaPointsLostMessages.push(
      `${character.name} loses ${staminaToTakeFromCharacter} points of stamina`
    );
  });

  nightPhaseMessages.push(
    ...xBottlesDrunkMessages,
    ...xStaminaPointsLostMessages
  );

  const HOURS_DRINKING = 1;

  timeInMins += HOURS_DRINKING * 60;

  nightPhaseMessages.push(
    `The team spends ${HOURS_DRINKING} hour drinking`,
    "DRINK event ends"
  );

  return timeInMins;
}

function executeChantEvent(
  questTeam,
  nightPhaseMessages,
  timeInMins,
  allSongs
) {
  nightPhaseMessages.push(
    "CHANT event starts",
    `Current time is ${convertTimeInMinsToHoursAndMinsString(timeInMins)}`
  );

  const randomSong = getRandomSong(questTeam, allSongs);

  return timeInMins;
}

function getRandomSong(questTeam, allSongs) {}

function getSingersAndPublic(questTeam, nightPhaseMessages, randomSong) {
  const chantData = {
    singers: [],
    public: [],
  };

  questTeam.forEach((character) => {
    const currentCharacterInstrument = character.equipment.instrument;

    if (randomSong.instruments.includes(currentCharacterInstrument)) {
      chantData.singers.push(character);

      nightPhaseMessages.push(
        `${character.name} plays ${currentCharacterInstrument}`
      );
    } else {
      chantData.public.push(character);

      nightPhaseMessages.push(`${character.name} listens to the song`);
    }
  });
}

function logMessages(messages) {
  console.log(
    util.inspect(messages, { showHidden: false, depth: null, colors: true })
  );
}

async function saveNewQuestToDB(questTeam, messages) {
  const questTeamCharacterNames = questTeam.map((character) => character.name);

  const questToSave = new Quest({
    day_number: messages.day_number,
    day_week: messages.day_name,
    start_time: messages.start_time,
    end_time: messages.end_time,
    characters: questTeamCharacterNames,
  });

  const newQuest = await questToSave.save();

  return newQuest;
}

export default { getAllQuests, createNewQuest };
