const attemptsToFitWords = 5000;
const gridsToMake = 5;
const gridSize = 5;

let usedWords = [];
let generatedGrids = [];
let goodStartingLetters = new Set()

let slots = gridSize * gridSize;
let gridDiv = document.getElementById("grid");
let row = 0;
let column = 0;
for (let slot = 0; slot < slots; slot++) {
    let div = document.createElement("DIV");
    div.id = row + "_" + column;
    div.classList.add("slot");
    div.style.border = '1px solid #e9e9e9';
    div.style.backgroundColor = '#e9e9e9';
    gridDiv.appendChild(div);
    column++;
    if (column >= gridSize) {
        column = 0;
        row++;
    }
}

let createCrossWordPuzzle = function () {
    let attemptToPlaceWordOnGrid = function (grid, word) {
        let text = getAWordToTry();
        for (let row = 0; row < gridSize; ++row) {
            for (let column = 0; column < gridSize; ++column) {
                word.text = text;
                word.row = row;
                word.column = column;
                word.vertical = Math.random() >= 0.5;

                if (grid.isLetter(row, column)) {
                    if (grid.update(word)) {
                        pushUsedWords(word.text);
                        return true;
                    }
                }
            }
        }
        return false;
    }

    let getAWordToTry = function () {
        let word = getRandomWord(words);
        let goodWord = isGoodWord(word);

        while (usedWords.includes(word) || !goodWord) {
            word = getRandomWord(words);
            goodWord = isGoodWord(word);
        }
        return word;
    }

    let getBestGrid = function (grids) {
        let bestGrid = grids[0];
        for (let grid of grids) {
            if (grid.getIntersections() >= bestGrid.getIntersections()) {
                bestGrid = grid;
            }
        }
        return bestGrid;
    }

    let isGoodWord = function (word) {
        let goodWord = false;
        for (let letter of goodStartingLetters) {
            if (letter === word.charAt(0)) {
                goodWord = true;
                break;
            }
        }
        return goodWord;
    }

    let generateGrids = function () {
        generatedGrids = [];

        for (let gridsMade = 0; gridsMade < gridsToMake; gridsMade++) {
            let grid = new CrosswordPuzzle();

            // pick a 5-letter starting word
            let word = new Word(
                getRandomWordOfSize(getUnusedWords(), gridSize),
                0, 0, false
            );
            grid.update(word);
            pushUsedWords(word.text);

            let continuousFails = 0;
            for (let attempts = 0; attempts < attemptsToFitWords; ++attempts) {
                let placed = attemptToPlaceWordOnGrid(grid, word);
                if (placed) {
                    continuousFails = 0;
                } else {
                    continuousFails++;
                }
                if (continuousFails > 470) {
                    break;
                }
            }

            generatedGrids.push(grid);
            if (grid.getIntersections() >= 4) {
                break;
            }
            usedWords = [];
        }
    }

    let displayCrosswordPuzzle = function (bestGrid) {
  let solutionGrid = bestGrid.grid; // store crossword answers globally
  window.solutionGrid = solutionGrid; // make accessible to checkAnswers()

  for (let row = 0; row < gridSize; ++row) {
    for (let column = 0; column < gridSize; ++column) {
      let slot = document.getElementById(row + "_" + column);

      if (solutionGrid[row][column] !== "_") {
        // Playable cell: create an input box for user guesses
        slot.innerHTML = `<input type="text" maxlength="1" class="cell-input" id="input_${row}_${column}">`;
        slot.style.backgroundColor = "white";
        slot.style.border = "1px solid #ccc";
      } else {
        // Black square (not used in crossword)
        slot.innerHTML = "";
        slot.style.backgroundColor = "#333";
        slot.style.border = "1px solid #333";
      }
    }
  }
};


    let pushUsedWords = function (text) {
        usedWords.push(text);
        text.split('').filter(char => goodStartingLetters.add(char));
    }

    generateGrids();
    let bestGrid = getBestGrid(generatedGrids);
    displayCrosswordPuzzle(bestGrid);
}

function checkAnswers() {
  let correct = 0;
  let total = 0;

  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const cell = document.getElementById(`input_${row}_${col}`);
      if (cell) {
        total++;
        const guess = cell.value.toUpperCase();
        const answer = solutionGrid[row][col].toUpperCase();

        if (guess === answer) {
          cell.style.backgroundColor = "lightgreen";
          correct++;
        } else if (guess) {
          cell.style.backgroundColor = "#ffb3b3";
        }
      }
    }
  }

  alert(`You got ${correct} / ${total} letters correct!`);
}

function revealSolution() {
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const cell = document.getElementById(`input_${row}_${col}`);
      if (cell) {
        cell.value = solutionGrid[row][col].toUpperCase();
        cell.style.backgroundColor = "lightyellow";
      }
    }
  }
}


function getUnusedWords() {
    return words.filter(val => !usedWords.includes(val));
}

function getRandomWordOfSize(wordList, wordSize) {
    // ✅ must match exactly 5 letters
    let properLengthWords = wordList.filter(val => val.length === wordSize);
    return properLengthWords[getRandomInt(properLengthWords.length)];
}

function getRandomWord(wordList) {
    // ✅ only pick 5-letter words
    let words = getUnusedWords().filter(val => val.length === gridSize);
    return words[getRandomInt(words.length)];
}

function getRandomInt(max) {
    return Math.floor(Math.random() * Math.floor(max));
}
