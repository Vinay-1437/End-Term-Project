const cells = document.querySelectorAll(".cell");
const buttons = document.querySelectorAll("button");
const submit = document.querySelector(".submit");

let selectedcell = null;

// BOARD //
let board = [];
let solutionBoard = [];

for (let i = 0; i < 9; i++) {
  board[i] = [];
  solutionBoard[i] = [];
  for (let j = 0; j < 9; j++) {
    board[i][j] = 0;
    solutionBoard[i][j] = 0;
  }
}

// LOAD //

function saveGame() {
  localStorage.setItem("board", JSON.stringify(board));
  localStorage.setItem("solutionBoard", JSON.stringify(solutionBoard));
  localStorage.setItem(
    "cells",
    JSON.stringify(
      [...cells].map(c => ({
        text: c.innerText,
        fixed: c.dataset.fixed,
        color: c.style.color
      }))
    )
  );
}

function loadGame() {
  let b = localStorage.getItem("board");
  let s = localStorage.getItem("solutionBoard");
  let c = localStorage.getItem("cells");

  if (!b || !s || !c) return false;

  board = JSON.parse(b);
  solutionBoard = JSON.parse(s);

  JSON.parse(c).forEach((d, i) => {
    cells[i].innerText = d.text;
    cells[i].dataset.fixed = d.fixed;
    cells[i].style.color = d.color;
  });

  return true;
}

// RULE CHECK //

function isSafe(r, c, n) {
  for (let i = 0; i < 9; i++) {
    if (board[r][i] === n) return false;
    if (board[i][c] === n) return false;
  }

  let sr = Math.floor(r / 3) * 3;
  let sc = Math.floor(c / 3) * 3;

  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[sr + i][sc + j] === n) return false;
    }
  }
  return true;
}

// SOLVER //

function solveSudoku() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (let n = 1; n <= 9; n++) {
          if (isSafe(r, c, n)) {
            board[r][c] = n;
            if (solveSudoku()) return true;
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

//  COUNT SOLUTIONS //

let count = 0;

function countSolutions() {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (board[r][c] === 0) {
        for (let n = 1; n <= 9; n++) {
          if (isSafe(r, c, n)) {
            board[r][c] = n;
            countSolutions();
            board[r][c] = 0;
            if (count > 1) return;
          }
        }
        return;
      }
    }
  }
  count++;
}

// SHUFFLE //

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// FILL RANDOM //

function fillRandom() {
  let nums = [1,2,3,4,5,6,7,8,9];
  shuffle(nums);

  for (let i = 0; i < 9; i++) {
    board[0][i] = nums[i];
  }

  solveSudoku();

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      solutionBoard[r][c] = board[r][c];
    }
  }

  let order = [];
  for (let i = 0; i < 81; i++) order.push(i);
  shuffle(order);

  for (let k = 0; k < order.length; k++) {
    let i = order[k];
    let r = Math.floor(i / 9);
    let c = i % 9;

    let temp = board[r][c];
    board[r][c] = 0;

    count = 0;
    countSolutions();

    if (count !== 1) {
      board[r][c] = temp;
    }
  }

  for (let i = 0; i < 81; i++) {
    let r = Math.floor(i / 9);
    let c = i % 9;

    if (board[r][c] === 0) {
      cells[i].innerText = "";
      cells[i].dataset.fixed = "false";
    } else {
      cells[i].innerText = board[r][c];
      cells[i].dataset.fixed = "true";
    }
    cells[i].style.color = "black";
  }

  saveGame(); 
}

// LOAD OR START //

if (!loadGame()) {
  fillRandom();
}

// CELL SELECT //

cells.forEach((cell, index) => {
  cell.dataset.index = index;

  cell.addEventListener("click", () => {
    if (cell.dataset.fixed === "true") return;

    if (selectedcell) selectedcell.classList.remove("selectedcell");

    selectedcell = cell;
    selectedcell.classList.add("selectedcell");
  });
});

// BUTTON INPUT //

buttons.forEach(button => {
  button.addEventListener("click", () => {
    let value = button.innerText;

    if (value === "RESET") {
      localStorage.clear();     
      start();
      return;
    }

    if (value === "SUBMIT") {
      Submit();
      return;
    }

    if (!selectedcell) return;
    if (selectedcell.dataset.fixed === "true") return;

    let index = selectedcell.dataset.index;
    let r = Math.floor(index / 9);
    let c = index % 9;

    selectedcell.innerText = value;
    board[r][c] = Number(value);

    selectedcell.style.color =
      Number(value) === solutionBoard[r][c] ? "black" : "red";

    saveGame();
  });
});

// RESET //

function start() {
  selectedcell = null;

  for (let i = 0; i < 81; i++) {
    cells[i].innerText = "";
    cells[i].style.color = "black";
    cells[i].classList.remove("selectedcell");
    cells[i].dataset.fixed = "false";
  }

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      board[r][c] = 0;
    }
  }

  fillRandom();
}

//SUBMIT //

function Submit() {
  for (let i = 0; i < 81; i++) {
    let r = Math.floor(i / 9);
    let c = i % 9;

    if (Number(cells[i].innerText) !== solutionBoard[r][c]) {
      alert("WRONG SOLUTION");
      return;
    }
  }
  alert("WINNER");
  localStorage.clear(); 
  start();
}
