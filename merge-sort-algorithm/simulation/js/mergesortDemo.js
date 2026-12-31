//Comments Dictionary
comments = {
  av_c1: "Select the entire array",
  av_c2: "Done sorting!",
  av_c3: "An array of length 1 cannot be split, ready for merge",
  av_c4: "Split the selected array (as evenly as possible)",
  av_c5: "Select the left subarray",
  av_c6: "Select the right subarray",
  av_c7: "Merge selected arrays back together, in sorted order",
  av_c8:
    "When one list becomes empty, copy all values from the remaining array into the sorted array",
  av_c9:
    "Select the smallest value from the front of each list (excluding values already in the sorted array)",
  av_c10: "Select the minimum of the two values",
  av_c11: "Add the selected value to the sorted array",
  av_c12: "Finished merging",
};

// One observation per JSAV step: stepComments[k] is shown when the
// animation is at step k. Messages follow JSAV's own step counter, so they
// stay in step with the picture even if Next is clicked during an animation.
var stepComments = [];
var pendingComment = "";
var currentStepIndex = 0;

const displayComment = function (str) {
  $("#ins").html(str);
};

// Add text to the message of the step that is being recorded
function addComment(text) {
  if (pendingComment && !/[.!?]$/.test(pendingComment)) {
    pendingComment += ".";
  }
  pendingComment = pendingComment ? pendingComment + " " + text : text;
}

// True when the animation is at its last step (or nothing is set up)
function mergeSortAtEnd() {
  return currentStepIndex >= stepComments.length - 1;
}

// Clear all recorded observations (used by Reset)
function clearMergeSortComments() {
  stepComments = [];
  pendingComment = "";
  currentStepIndex = 0;
  displayComment("");
}

/*global alert: true, ODSA */
$(document).ready(function () {
  "use strict";
  var av, // for JSAV library object
    arr; // for the JSAV array

  // Load the interpreter created by odsaAV.js
  var config = ODSA.UTILS.loadConfig(),
    interpret = config.interpreter,
    settings = config.getSettings(); // Settings for the AV

  // Initialize the arraysize dropdown list
  ODSA.AV.initArraySize(5, 12, 6);
  // Process about button: Pop up a message with an Alert

  // Execute the "Run" button function
  function runIt() {
    var arrValues = ODSA.AV.processArrayValues();

    // If arrValues is null, the user gave us junk which they need to fix
    if (arrValues) {
      ODSA.AV.reset(true);
      // sizeCanvas() sets the canvas size; JSAV's own autoresize only ever
      // widens it, which left the arrays off-centre after a window resize
      av = new JSAV($(".avcontainer"), {
        settings: settings,
        autoresize: false,
      });
      stepComments = ["This is the array to be sorted."];
      pendingComment = "";
      currentStepIndex = 0;
      // Show the observation of the step JSAV is displaying
      av.container.on("jsav-updatecounter", function (e, current) {
        currentStepIndex = current - 1;
        displayComment(stepComments[currentStepIndex] || "");
      });
      // Create a new array using the layout the user has selected
      arr = av.ds.array(arrValues, { indexed: true });
      sizeCanvas(av.canvas, arrValues.length);
      av.displayInit();

      // BEGIN MERGESORT IMPLEMENTATION
      var level = 1;
      var column = 1;
      addComment(comments["av_c1"]);
      mergesort(arr, level, column);
      // END MERGESORT IMPLEMENTATION
      // av.recorded() closes one more step (after the last merge);
      // show 'Done sorting!' there
      stepComments.push(comments["av_c2"]);
      av.recorded(); // mark the end
      currentStepIndex = 0;
      displayComment(stepComments[0]);
    }
  }

  // Record a step together with its observation
  function step() {
    stepComments.push(pendingComment);
    pendingComment = "";
    av.step();
  }

  // The space required for each row to be displayed
  var rowHeight = 75;
  var blockWidth = 32;

  // Size the canvas for an array of n values. Arrays are placed by
  // percentage of the canvas width, so they follow the window when it is
  // resized. Below the minimum width needed to keep the arrays of every
  // row apart, the canvas scrolls sideways instead of letting them overlap.
  function sizeCanvas(canvas, n) {
    var minWidth = 0,
      rows = 0,
      slots,
      maxLen;
    do {
      slots = Math.pow(2, rows);
      maxLen = Math.ceil(n / slots);
      minWidth = Math.max(minWidth, slots * (maxLen * blockWidth + 10));
      rows++;
    } while (maxLen > 1);
    canvas.css({
      "min-width": minWidth + "px",
      "min-height": rows * rowHeight + "px",
    });
  }

  /**
   * Recursively splits input array until single element arrays are achieved,
   * arrays are then merged back together in sorted order
   *
   * arr - a JSAV array
   * level - the current depth of the recursion
   * column - the column number of the current array
   */
  function mergesort(arr, level, column) {
    // Correctly position the array
    setPosition(arr, level, column);

    var arrLen = arr.size();
    var returnArr = arr;

    arr.highlight();
    if (arrLen === 1) {
      // Base case

      //displayComment(comments["av_c3"]);
      addComment(comments["av_c3"]);
      step();
      arr.unhighlight();
    } else if (arrLen > 1) {
      // General recursive case
      step();

      //displayComment(comments["av_c4"]);
      addComment(comments["av_c4"]);
      arr.unhighlight();

      // Find the middle of the array,
      // if can't split evenly make the first array larger
      var midPoint = Math.ceil(arrLen / 2);

      // Create and display sub-arrays
      var subArr1 = arr.slice(0, midPoint);
      var avSubArr1 = av.ds.array(subArr1, { indexed: true, center: false });
      var subArr2 = arr.slice(midPoint, arrLen);
      var avSubArr2 = av.ds.array(subArr2, { indexed: true, center: false });

      step();

      // Recurse on both sub-arrays

      //displayComment(comments["av_c5"]);
      addComment(comments["av_c5"]);
      var childArr1Col = column * 2 - 1;
      var retArr1 = mergesort(avSubArr1, level + 1, childArr1Col);

      //displayComment(comments["av_c6"]);
      addComment(comments["av_c6"]);
      var childArr2Col = column * 2;
      var retArr2 = mergesort(avSubArr2, level + 1, childArr2Col);

      returnArr = merge(arr, retArr1, retArr2);
    }
    return returnArr;
  }

  /**
   * Merges two arrays back together in sorted order
   *
   * origArr - the original array that will be overwritten by the merge
   * arr1 - the first array to merge
   * arr2 - the second array to merge
   */
  function merge(origArr, arr1, arr2) {
    //displayComment(comments["av_c7"]);
    addComment(comments["av_c7"]);
    // Clear the values from the original array
    for (var i = 0; i < origArr.size(); i++) {
      origArr.value(i, "");
    }

    arr1.highlight();
    arr2.highlight();
    step();

    if (arr1.size() > 1) {
      arr1.unhighlight();
      arr2.unhighlight();
    }

    var pos1 = 0;
    var pos2 = 0;
    var index = 0;

    // Merge the two arrays together, in sorted order
    while (pos1 < arr1.size() || pos2 < arr2.size()) {
      if (pos1 === arr1.size() || pos2 === arr2.size()) {
        //displayComment(comments["av_c8"]);
        addComment(comments["av_c8"]);
      } else {
        // Eliminate one step for single element arrays to reduce tedium
        if (arr1.size() > 1) {
          if (pos1 < arr1.size()) {
            arr1.highlight(pos1);
          }
          if (pos2 < arr2.size()) {
            arr2.highlight(pos2);
          }

          //displayComment(comments["av_c9"]);
          addComment(comments["av_c9"]);
          step();
        }

        //displayComment(comments["av_c10"]);
        addComment(comments["av_c10"]);
      }

      if (
        pos1 < arr1.size() &&
        (arr1.value(pos1) <= arr2.value(pos2) || pos2 === arr2.size())
      ) {
        arr1.unhighlight(pos1).highlightBlue(pos1);
        step();

        origArr.value(index, arr1.value(pos1));
        // Clear the value from the previous array
        arr1.value(pos1, "");
        arr1.unhighlightBlue(pos1);
        pos1++;
      } else {
        arr2.unhighlight(pos2).highlightBlue(pos2);
        step();

        origArr.value(index, arr2.value(pos2));
        // Clear the value from the previous array
        arr2.value(pos2, "");
        arr2.unhighlightBlue(pos2);
        pos2++;
      }

      origArr.highlightBlue(index);

      //displayComment(comments["av_c11"]);
      addComment(comments["av_c11"]);
      step();

      origArr.unhighlightBlue(index).markSorted(index);
      index++;
    }

    addComment(comments["av_c12"]);
    arr1.hide();
    arr2.hide();
    step();

    av.clearumsg();
    return origArr;
  }

  /**
   * Calculate and set the appropriate 'top' and 'left' CSS values based
   * on the specified array's level of recursion, column number and the
   * number of elements in the array
   *
   * arr - the JSAV array to set the 'top' and 'left' values for
   * level - the level of recursion, the full-size array is level 1
   * column - the array's column number in the current row
   */
  function setPosition(arr, level, column) {
    // Calculate the number of arrays in the current row
    var numArrInRow = Math.pow(2, level - 1);

    // Divide the canvas width into 2 * numArrInRow parts: odd multiples
    // of one part, (2 * column - 1), give the centre line of each array in
    // the row (as a percentage of the canvas width, so the layout follows
    // the window size). Subtract half the array's length
    // (blockWidth * arr.size()) to find its left edge.
    var centre = (100 * (2 * column - 1)) / (2 * numArrInRow);
    var left =
      "calc(" + centre + "% - " + (blockWidth * arr.size()) / 2 + "px)";
    var top = rowHeight * (level - 1);

    // Set the top and left values so that all arrays are spaced properly
    arr.element.css({ left: left, top: top });
  }

  // Connect action callbacks to the HTML entities

  $("#run").click(runIt);
  $("#ssperform").submit(function (evt) {
    evt.stopPropagation();
    evt.preventDefault();
    runIt();
  });
  $("#reset").click(ODSA.AV.reset);
});
