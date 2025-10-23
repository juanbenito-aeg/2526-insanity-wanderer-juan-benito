function rollDice(faces) {
  const diceRollResult = Math.floor(Math.random() * (faces - 1 + 1) + 1);
  return diceRollResult;
}

function convertTimeInMinsToHoursAndMinsString(timeInMins) {
  let hours = timeInMins / 60;
  if (hours >= 24) {
    hours -= 24;
  }
  if (hours < 10) {
    hours = "0" + hours;
  }

  let mins = timeInMins - hours * 60;
  if (mins < 10) {
    mins = "0" + mins;
  }

  const hoursAndMinsString = `${hours}:${mins}`;
  return hoursAndMinsString;
}

export { rollDice, convertTimeInMinsToHoursAndMinsString };
