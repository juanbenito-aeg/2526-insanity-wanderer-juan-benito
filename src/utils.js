function rollDice(faces) {
  const diceRollResult = Math.floor(Math.random() * (faces - 1 + 1) + 1);
  return diceRollResult;
}

function convertTimeInMinsToHoursAndMinsString(timeInMins) {
  let hours = timeInMins / 60;

  let mins = Math.round((hours - Math.trunc(hours)) * 60);

  hours = Math.trunc(hours);

  if (hours >= 24) {
    hours -= 24;
  }
  if (hours < 10) {
    hours = "0" + hours;
  }

  if (mins < 10) {
    mins = "0" + mins;
  }

  const hoursAndMinsString = `${hours}:${mins}`;
  return hoursAndMinsString;
}

export { rollDice, convertTimeInMinsToHoursAndMinsString };
