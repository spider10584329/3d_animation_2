// Color definitions for different weeks (WEEK1-WEEK8)
export const fruitColors = {
    red: '#ff6767',        // WEEK1
    orange: '#fdad35',     // WEEK2
    yellow: '#fff06d',     // WEEK3
    green: '#56e056',      // WEEK4
    blue: '#4ba1fc',       // WEEK5
    lavender: '#5856e4',   // WEEK6
    purple: '#b584ff',     // WEEK7
    pink: '#fd79fd',       // WEEK8
    lightgrey: '#e7e5e5',  // Empty/default
};

export const fruitTypes = Object.keys(fruitColors);

export function getBorderColor(color) {
  const shades = {
    red: '#8f1616',        // WEEK1
    orange: '#976111',     // WEEK2
    yellow: '#927d1e',     // WEEK3
    green: '#076607',      // WEEK4
    blue: '#3d546d',       // WEEK5
    lavender: '#38374d',   // WEEK6
    purple: '#524666',     // WEEK7
    pink: '#744a5f',       // WEEK8
    lightgrey: '#8d8282',  // Empty/default
  };
  return shades[color] || shades.lightgrey;
}

export function brightenColor(color) {
  // Returns an even brighter shade for selection
  const bright = {
      red: '#fc7777',        // WEEK1
      orange: '#fdbc5a',     // WEEK2
      yellow: '#fde475',     // WEEK3
      green: '#78ff78',      // WEEK4
      blue: '#71ace7',       // WEEK5
      lavender: '#8381fc',   // WEEK6
      purple: '#c6a1fd',     // WEEK7
      pink: '#f79bca',       // WEEK8
      lightgrey: '#ffffff',  // Changed to white for clear selection visibility
  };
  return bright[color] || color;
}

export function getRandomFruit() {
  return fruitTypes[Math.floor(Math.random() * fruitTypes.length)];
}