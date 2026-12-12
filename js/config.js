
const CONFIG = {
  
  API_URL: "https://script.google.com/macros/s/AKfycbwOmQoAVUiuBcJs7lhf4skNKajXd_o9t3e0pJJqOIo-K-3-rIq2wXbOUd8TnP-9u4Wg7g/exec",

  // Payment options shown in the registration form (placeholder numbers: replace them)
  PAYMENTS: {
    bkash: { label: "bKash", number: "01712-345678" },
    nagad: { label: "Nagad", number: "01812-345678" }
  },

  EVENT_DATE: "2027-03-26T09:00:00+06:00",

  // [name, emoji, price in BDT] (prices are placeholders)
  SEGMENTS: {
    indoor: [["Lensation","📸",600],["Glyph Matrix","🔤",200],["Scrap Book","📒",200],["Pin Point on Map","📍",200],["Wall Magazine","🗞️",300],["Survival Saga","🏕️",200],["Tetris","🧩",150],["Hidden Object Quest","🔎",150]],
    outdoor: [["Obstacle Ground","🧗",300],["Tic Tac Toe","⭕",200],["Blitz Ball","⚽",300],["Bingo","🎯",150]]
  }
};
