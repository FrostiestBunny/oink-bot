const getRandomInt = (min, max) => {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const getRandomIndex = (array) => {
  return Math.floor(Math.random() * array.length);
};

const chooseWithProbabilities = (array, intervals) => {
  const r = getRandomInt(1, 100);

  for (let i = 0; i < array.length; i++) {
    if (r >= intervals[i][0] && r <= intervals[i][1]) {
      return array[i];
    }
  }
};

const chooseRandomItemsFromArray = (array, n) => {
  // chooses random n items from array without duplicates
  const items = [];
  const arrayCopy = [...array];
  for (let i = 0; i < n; i++) {
    const index = getRandomIndex(arrayCopy);
    items.push(arrayCopy[index]);
    arrayCopy.splice(index, 1);
  }
  return items;
};

module.exports = { chooseWithProbabilities, chooseRandomItemsFromArray };

// let test = ['gomenasorry', 'gomenyasorry', 'sowwy'];

// const results = [];

// for (let i = 0; i < 1000; i++) {
//   const result = choose(test, [
//     [1, 80],
//     [81, 90],
//     [91, 100],
//   ]);
//   results.push(result);
// }

// const occurrences = results.reduce((acc, curr) => {
//   return acc[curr] ? ++acc[curr] : (acc[curr] = 1), acc;
// }, {});
// console.log(occurrences);
